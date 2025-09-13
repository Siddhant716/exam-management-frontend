import React from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Typography, Container, Box, Button } from '@mui/material';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ExamsPage from './pages/ExamsPage.jsx';
import ExamDetailPage from './pages/ExamDetailPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import JudgeAssignedExams from './pages/JudgeAssignedExams.jsx';
import JudgeLevelParticipants from './pages/JudgeLevelParticipants.jsx';
import ScoreForm from './pages/ScoreForm.jsx';
import LeaderboardPage from './pages/LeaderboardPage.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#6c63ff' },
    secondary: { main: '#ff6584' },
    background: { default: '#f7f7fb' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, Roboto, Helvetica, Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { variant: 'contained' },
      styleOverrides: {
        root: { borderRadius: 10, boxShadow: 'none' },
        containedPrimary: { boxShadow: '0 6px 12px rgba(108,99,255,0.25)' },
      },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiPaper: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
  },
});

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function TopBar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  const role = (user?.role || '').toLowerCase();
  const isExamManager = role === 'exam_manager';
  const isJudge = role === 'judge';

  return (
    <AppBar position="sticky" color="primary" sx={{
      background: 'linear-gradient(90deg, rgba(108,99,255,0.95) 0%, rgba(255,101,132,0.95) 100%)',
      backdropFilter: 'saturate(180%) blur(6px)'
    }}>
      <Toolbar sx={{ minHeight: 80, px: { xs: 2, md: 4 } }}>
        <Typography variant="h5" sx={{ flexGrow: 1, color: 'common.white', fontWeight: 800, letterSpacing: 0.4, fontSize: { xs: 22, md: 26 } }}>EEMS</Typography>
        {!isAuthPage && isAuthenticated && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1,
            '& a, & button': { color: 'common.white', opacity: 0.9, fontWeight: 700, fontSize: { xs: 14, md: 16 }, px: { xs: 1.25, md: 1.75 }, py: { xs: 0.75, md: 1 } },
            '& a:hover, & button:hover': { opacity: 1 }
          }}>
            <Button component={Link} to="/exams">Exams</Button>
            <Button component={Link} to="/leaderboard">Leaderboard</Button>
            {isExamManager && (
              <Button component={Link} to={`/dashboard/${role}`}>Dashboard</Button>
            )}
            {isJudge && (
              <Button component={Link} to="/judge/assigned">My Assignments</Button>
            )}
          </Box>
        )}
        {isAuthenticated && (
          <Box sx={{ display: 'flex', alignItems: 'center', ml: 2, gap: 1.5 }}>
            <Typography variant="body1" sx={{ color: 'common.white', opacity: 0.95, fontWeight: 600, fontSize: { xs: 14, md: 16 } }}>{user?.name}</Typography>
            <Button onClick={logout} sx={{ color: 'common.white', fontWeight: 700, fontSize: { xs: 14, md: 16 }, px: { xs: 1.25, md: 1.75 }, py: { xs: 0.75, md: 1 } }}>Logout</Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <TopBar />
        <Container maxWidth="lg">
          <Box sx={{ py: 3 }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/exams" element={<PrivateRoute><ExamsPage /></PrivateRoute>} />
              <Route path="/exams/:id" element={<PrivateRoute><ExamDetailPage /></PrivateRoute>} />
              <Route path="/leaderboard" element={<PrivateRoute><LeaderboardPage /></PrivateRoute>} />
              <Route path="/dashboard/:role" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
              <Route path="/judge/assigned" element={<PrivateRoute><JudgeAssignedExams /></PrivateRoute>} />
              <Route path="/judge/:examId/levels/:levelId/participants" element={<PrivateRoute><JudgeLevelParticipants /></PrivateRoute>} />
              <Route path="/judge/:examId/levels/:levelId/participants/:participantId/score" element={<PrivateRoute><ScoreForm /></PrivateRoute>} />
              <Route path="*" element={<Navigate to="/exams" replace />} />
            </Routes>
          </Box>
        </Container>
      </AuthProvider>
    </ThemeProvider>
  );
}



