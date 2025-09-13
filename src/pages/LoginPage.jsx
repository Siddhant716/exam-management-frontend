import React, { useState } from 'react';
import { Avatar, Box, Button, Container, TextField, Typography, Paper } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await login(email, password);
      const role = (user?.role || '').toLowerCase();
      if (role === 'exam_manager') {
        navigate('/dashboard/exam_manager');
      } else if (role === 'judge') {
        navigate('/judge/assigned');
      } else {
        navigate('/exams');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #f0f1ff 0%, #fef0f4 100%)' }}>
      <Container maxWidth="xs">
        <Paper elevation={6} sx={{ p: 4 }}>
          <Box display="flex" flexDirection="column" alignItems="center">
            <Avatar sx={{ m: 1, bgcolor: 'primary.main', width: 56, height: 56 }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, mt: 1 }}>Welcome back</Typography>
            <Typography variant="body2" color="text.secondary">Sign in to continue</Typography>
            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, width: '100%' }}>
              <TextField margin="normal" required fullWidth label="Email Address" autoComplete="email" value={email} onChange={(e)=>setEmail(e.target.value)} />
              <TextField margin="normal" required fullWidth label="Password" type="password" autoComplete="current-password" value={password} onChange={(e)=>setPassword(e.target.value)} />
              {error && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{error}</Typography>}
              <Button type="submit" fullWidth sx={{ mt: 3 }} disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
              <Button 
                fullWidth 
                variant="outlined" 
                sx={{ mt: 1 }} 
                onClick={() => navigate('/register')}
              >
                Don't have an account? Sign Up
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}



