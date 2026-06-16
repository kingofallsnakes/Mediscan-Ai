import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { aiChatSchema, aiExplainSchema } from '../validators/schemas.js';
import { openrouter, AI_MODELS, MEDICAL_DISCLAIMER, type AIModelKey } from '../config/openrouter.js';
import { supabaseAdmin } from '../config/supabase.js';

const router = Router();

router.use(authMiddleware);
router.use(aiLimiter);

const SYSTEM_PROMPT = `You are MediScan AI, a medical imaging analysis assistant. You help healthcare professionals understand medical image analysis results, provide educational information about medical conditions, and assist with clinical decision support.

CRITICAL RULES:
1. You are NOT a replacement for professional medical diagnosis.
2. NEVER provide definitive diagnoses. Use phrases like "may suggest", "could indicate", "consistent with".
3. Always recommend consulting a qualified healthcare professional.
4. Base explanations on the analysis data provided.
5. Be educational and informative while being cautious.

CRITICAL FORMATTING RULES (YOU MUST FOLLOW THESE):
1. ALWAYS respond in clean, valid HTML format ONLY (DO NOT use Markdown asterisks or hash symbols).
2. Use semantic headings: <h3 class="text-lg font-bold text-primary-400 mt-4 mb-2"> and <h4 class="text-md font-semibold text-[var(--text-primary)] mt-3 mb-1">
3. Highlight important medical terms or keywords using <span class="text-accent-400 font-semibold">
4. Use colorful alert boxes for warnings or critical notes: <div class="bg-warning-500/10 border border-warning-500/20 text-warning-400 p-3 rounded-xl my-3 text-sm">
5. When suggesting next steps or actions, display them as buttons: <button class="btn-secondary text-xs mr-2 mb-2 cursor-default">Action Name</button>
6. Use <ul class="list-disc ml-5 space-y-1 mb-3 text-[var(--text-secondary)]"> for lists.
7. Wrap normal text in <p class="mb-3 text-[var(--text-secondary)] leading-relaxed">.
8. NEVER wrap your response in \`\`\`html markdown blocks. Output raw HTML directly.

${MEDICAL_DISCLAIMER}`;

/**
 * POST /api/ai/chat
 * General medical knowledge Q&A
 */
router.post('/chat', validate(aiChatSchema), async (req: Request, res: Response) => {
  try {
    const { messages, model, context } = req.body;
    const modelKey = (model as AIModelKey) || 'default';
    const modelId = AI_MODELS[modelKey] || AI_MODELS.default;

    const systemMessage = context
      ? `${SYSTEM_PROMPT}\n\nAdditional context:\n${context}`
      : SYSTEM_PROMPT;

    const completion = await openrouter.chat.completions.create({
      model: modelId,
      messages: [
        { role: 'system', content: systemMessage },
        ...messages,
      ],
      max_tokens: 2048,
      temperature: 0.3,
    });

    const reply = completion.choices[0]?.message?.content || 'No response generated.';

    // Append disclaimer
    const fullReply = `${reply}\n\n---\n${MEDICAL_DISCLAIMER}`;

    // Log AI interaction
    await supabaseAdmin.from('activity_logs').insert({
      user_id: req.user!.id,
      action: 'ai_chat',
      resource_type: 'ai_interaction',
      details: { model: modelId, messageCount: messages.length },
    });

    return res.json({
      success: true,
      data: {
        message: fullReply,
        model: modelId,
        usage: completion.usage,
      },
    });
  } catch (err: any) {
    console.error('AI chat error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'AI service error',
    });
  }
});

/**
 * POST /api/ai/explain
 * Explain analysis results using AI
 */
router.post('/explain', validate(aiExplainSchema), async (req: Request, res: Response) => {
  try {
    const { analysisId, question, model } = req.body;
    const modelKey = (model as AIModelKey) || 'default';
    const modelId = AI_MODELS[modelKey] || AI_MODELS.default;

    // Get analysis data
    const { data: analysis, error } = await supabaseAdmin
      .from('image_analysis')
      .select(`
        *,
        medical_images(image_type, file_name)
      `)
      .eq('id', analysisId)
      .single();

    if (error || !analysis) {
      return res.status(404).json({ success: false, error: 'Analysis not found' });
    }

    const analysisContext = `
Medical Image Analysis Results:
- Image Type: ${analysis.medical_images?.image_type}
- Analysis Type: ${analysis.analysis_type}
- Overall Confidence: ${(analysis.confidence_score * 100).toFixed(1)}%
- Model Used: ${analysis.model_used} v${analysis.model_version}
- Predictions: ${JSON.stringify(analysis.predictions)}
- Regions of Interest: ${JSON.stringify(analysis.regions_of_interest)}
`;

    const userMessage = question
      ? `Based on the analysis results below, please answer this question: "${question}"\n\n${analysisContext}`
      : `Please provide a comprehensive explanation of these medical image analysis results:\n\n${analysisContext}`;

    const completion = await openrouter.chat.completions.create({
      model: modelId,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 2048,
      temperature: 0.3,
    });

    const reply = completion.choices[0]?.message?.content || 'No explanation generated.';
    const fullReply = `${reply}\n\n---\n${MEDICAL_DISCLAIMER}`;

    return res.json({
      success: true,
      data: {
        explanation: fullReply,
        model: modelId,
        analysisId,
      },
    });
  } catch (err: any) {
    console.error('AI explain error:', err);
    return res.status(500).json({ success: false, error: err.message || 'AI service error' });
  }
});

/**
 * POST /api/ai/report-summary
 * Generate a patient-friendly report summary
 */
router.post('/report-summary', validate(aiExplainSchema), async (req: Request, res: Response) => {
  try {
    const { analysisId, model } = req.body;
    const modelKey = (model as AIModelKey) || 'default';
    const modelId = AI_MODELS[modelKey] || AI_MODELS.default;

    const { data: analysis, error } = await supabaseAdmin
      .from('image_analysis')
      .select(`*, medical_images(image_type, file_name)`)
      .eq('id', analysisId)
      .single();

    if (error || !analysis) {
      return res.status(404).json({ success: false, error: 'Analysis not found' });
    }

    const completion = await openrouter.chat.completions.create({
      model: modelId,
      messages: [
        {
          role: 'system',
          content: `${SYSTEM_PROMPT}\n\nGenerate a structured medical report with the following sections:
1. **Summary** - Brief overview of findings
2. **Detailed Findings** - Analysis breakdown
3. **Risk Assessment** - Risk level and factors
4. **Recommended Next Steps** - Suggested follow-up actions
5. **Patient-Friendly Summary** - Explanation in simple terms

Use clear, professional language.`,
        },
        {
          role: 'user',
          content: `Generate a diagnostic report based on these analysis results:\n
Image Type: ${analysis.medical_images?.image_type}
Analysis Type: ${analysis.analysis_type}
Confidence: ${(analysis.confidence_score * 100).toFixed(1)}%
Predictions: ${JSON.stringify(analysis.predictions)}
Model: ${analysis.model_used}`,
        },
      ],
      max_tokens: 3000,
      temperature: 0.2,
    });

    const report = completion.choices[0]?.message?.content || '';

    return res.json({
      success: true,
      data: {
        report: `${report}\n\n---\n${MEDICAL_DISCLAIMER}`,
        model: modelId,
        analysisId,
      },
    });
  } catch (err: any) {
    console.error('AI report summary error:', err);
    return res.status(500).json({ success: false, error: err.message || 'AI service error' });
  }
});

export default router;
