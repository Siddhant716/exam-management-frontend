import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardActions, CardContent, Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField, Typography, Chip, Stack } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

export default function ExamManagerDashboard() {
  const { user } = useAuth();
  const isExamManager = useMemo(() => user?.role === 'exam_manager', [user]);

  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(true);
  const [createForm, setCreateForm] = useState({ title: '', description: '', venue: '', startAt: '', endAt: '' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/api/exams');
        setExams(data.exams || []);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load exams');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleCreate = async () => {
    try {
      const payload = {
        title: createForm.title,
        description: createForm.description,
        venue: createForm.venue,
        startAt: createForm.startAt ? new Date(createForm.startAt).toISOString() : undefined,
        endAt: createForm.endAt ? new Date(createForm.endAt).toISOString() : undefined,
      };
      const { data } = await api.post('/api/exams', payload);
      setExams((prev) => [data.exam, ...prev]);
      setCreateOpen(false);
      setCreateForm({ title: '', description: '', venue: '', startAt: '', endAt: '' });
    } catch (err) {
      alert(err?.response?.data?.message || 'Create failed');
    }
  };

  if (!isExamManager) {
    return <Typography color="error">only exam manager  can register the exam</Typography>;
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Register Exam</Typography>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Create Exam</DialogTitle>
        <DialogContent>
          <TextField margin="normal" fullWidth label="Subject" value={createForm.title} onChange={(e)=>setCreateForm({...createForm, title: e.target.value})} />
          <TextField margin="normal" fullWidth multiline minRows={3} label="Description" value={createForm.description} onChange={(e)=>setCreateForm({...createForm, description: e.target.value})} />
          <TextField margin="normal" fullWidth label="Venue" value={createForm.venue} onChange={(e)=>setCreateForm({...createForm, venue: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="Start Date & Time" InputLabelProps={{ shrink: true }} value={createForm.startAt} onChange={(e)=>setCreateForm({...createForm, startAt: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="End Date & Time" InputLabelProps={{ shrink: true }} value={createForm.endAt} onChange={(e)=>setCreateForm({...createForm, endAt: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>

      <Box mt={3}>
        <Typography variant="h6" gutterBottom>Your Exams</Typography>
        {loading ? (
          <Typography>Loading...</Typography>
        ) : error ? (
          <Typography color="error">{error}</Typography>
        ) : (
          <Grid container spacing={2}>
            {exams.map((exam) => (
              <Grid item xs={12} sm={6} md={4} key={exam._id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{exam.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{exam.description}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center" mt={1}>
                      <Typography variant="caption">Judges ({(exam.judges || []).length}/2):</Typography>
                      <Box display="flex" gap={0.5} flexWrap="wrap">
                        {(exam.judges || []).map((j) => (
                          <Chip key={j._id || j} size="small" label={j.name ? j.name : j} />
                        ))}
                      </Box>
                    </Stack>
                  </CardContent>
                  <CardActions>
                    <Button size="small" component={Link} to={`/exams/${exam._id}`}>Manage</Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Box>
  );
}
