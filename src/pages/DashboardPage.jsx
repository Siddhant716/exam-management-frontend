import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Typography, Box, Button, Stack } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';
import ExamManagerDashboard from './ExamManagerDashboard.jsx';

export default function DashboardPage() {
  const { role: roleParam } = useParams();
  const { user } = useAuth();
  const role = (roleParam || user?.role || '').toLowerCase();

  const renderContent = () => {
    switch (role) {
      case 'academy':
        return (
          <Stack spacing={2}>
            <Typography>Academy Dashboard: manage exams, levels, judges.</Typography>
            <Button variant="contained" component={Link} to="/exams">Manage Exams</Button>
          </Stack>
        );
      case 'exam_manager':
        return <ExamManagerDashboard />;
      case 'exammanger':
      case 'exammanager':
        return (
          <Stack spacing={2}>
            <Typography>Exam Manager Dashboard: manage assigned exams.</Typography>
            <Button variant="contained" component={Link} to="/exams">View Exams</Button>
          </Stack>
        );
      case 'judge':
        return (
          <Stack spacing={2}>
            <Typography>Judge Dashboard: view assigned exams and score participants.</Typography>
            <Button variant="contained" component={Link} to="/judge/assigned">Assigned Exams</Button>
          </Stack>
        );
      case 'participant':
      default:
        return (
          <Stack spacing={2}>
            <Typography>Participant Dashboard: browse and register for exams.</Typography>
            <Button variant="contained" component={Link} to="/exams">Browse Exams</Button>
          </Stack>
        );
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Dashboard</Typography>
      {renderContent()}
    </Box>
  );
}
