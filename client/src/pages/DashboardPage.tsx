import { useAuthStore } from '../stores/authStore';
import UserDashboard from './dashboards/UserDashboard';
import DoctorDashboard from './dashboards/DoctorDashboard';
import ResearchDashboardPage from './ResearchDashboardPage';

export default function DashboardPage() {
  const { user } = useAuthStore();

  if (user?.role === 'doctor') {
    return <DoctorDashboard />;
  }

  if (user?.role === 'researcher') {
    return <ResearchDashboardPage />;
  }

  // Admin or Student/Patient default
  return <UserDashboard />;
}
