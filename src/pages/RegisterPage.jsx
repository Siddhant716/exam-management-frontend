import React, { useState } from 'react';
import { Avatar, Box, Button, Container, MenuItem, Paper, TextField, Typography } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'participant' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/login', { state: { fromRegistration: true } });
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed');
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
              <PersonAddAlt1Icon />
            </Avatar>
            <Typography component="h1" variant="h5" sx={{ fontWeight: 700, mt: 1 }}>Create account</Typography>
            <Typography variant="body2" color="text.secondary">Join the platform</Typography>
            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3, width: '100%' }}>
              <TextField margin="normal" required fullWidth label="Full name" name="name" value={form.name} onChange={handleChange} />
              <TextField margin="normal" required fullWidth label="Email" name="email" value={form.email} onChange={handleChange} />
              <TextField margin="normal" required fullWidth label="Password" type="password" name="password" value={form.password} onChange={handleChange} />
              <TextField select margin="normal" fullWidth label="Role" name="role" value={form.role} onChange={handleChange}>
                <MenuItem value="participant">Participant</MenuItem>
                <MenuItem value="judge">Judge</MenuItem>
                <MenuItem value="exam_manager">Exam Manager</MenuItem>
                <MenuItem value="academy">Academy</MenuItem>
              </TextField>
              {error && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{error}</Typography>}
              <Box display="flex" alignItems="center" gap={2}>
                <Button type="submit" fullWidth sx={{ mt: 3 }} disabled={loading}>
                  {loading ? 'Signing up...' : 'Sign up'}
                </Button>
                <Button variant="outlined" fullWidth sx={{ mt: 3 }} onClick={() => navigate('/login')}>Sign in</Button>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}



