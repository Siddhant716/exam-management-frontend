import React, { useEffect, useMemo, useState } from 'react';
import { Box, Button, Card, CardActions, CardContent, Grid, TextField, Typography, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ExamsPage() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ title: '', description: '', venue: '', startAt: '', endAt: '' });

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ _id: '', title: '', description: '', venue: '', startAt: '', endAt: '' });

  const canManage = useMemo(() => ['academy', 'exam_manager'].includes(user?.role), [user]);

  const fetchExams = async () => {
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

  useEffect(() => { fetchExams(); }, []);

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

  const openEdit = (exam) => {
    setEditForm({ _id: exam._id, title: exam.title, description: exam.description || '', venue: exam.venue || '', startAt: exam.startAt ? exam.startAt.slice(0,16) : '', endAt: exam.endAt ? exam.endAt.slice(0,16) : '' });
    setEditOpen(true);
  };

  const handleEdit = async () => {
    try {
      const { _id, title, description, venue, startAt, endAt } = editForm;
      const payload = {
        title,
        description,
        venue,
        startAt: startAt ? new Date(startAt).toISOString() : undefined,
        endAt: endAt ? new Date(endAt).toISOString() : undefined,
      };
      const { data } = await api.put(`/api/exams/${_id}`, payload);
      setExams((prev) => prev.map((e) => (e._id === _id ? data.exam : e)));
      setEditOpen(false);
    } catch (err) {
      alert(err?.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this exam?')) return;
    try {
      await api.delete(`/api/exams/${id}`);
      setExams((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">Exams</Typography>
        {canManage && (
          <Button variant="contained" onClick={() => setCreateOpen(true)}>New Exam</Button>
        )}
      </Box>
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
                </CardContent>
                <CardActions>
                  <Button size="small" component={Link} to={`/exams/${exam._id}`}>Open</Button>
                  {canManage && (
                    <>
                      <Button size="small" onClick={() => openEdit(exam)}>Edit</Button>
                      <Button size="small" color="error" onClick={() => handleDelete(exam._id)}>Delete</Button>
                    </>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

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

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Exam</DialogTitle>
        <DialogContent>
          <TextField margin="normal" fullWidth label="Subject" value={editForm.title} onChange={(e)=>setEditForm({...editForm, title: e.target.value})} />
          <TextField margin="normal" fullWidth multiline minRows={3} label="Description" value={editForm.description} onChange={(e)=>setEditForm({...editForm, description: e.target.value})} />
          <TextField margin="normal" fullWidth label="Venue" value={editForm.venue} onChange={(e)=>setEditForm({...editForm, venue: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="Start Date & Time" InputLabelProps={{ shrink: true }} value={editForm.startAt} onChange={(e)=>setEditForm({...editForm, startAt: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="End Date & Time" InputLabelProps={{ shrink: true }} value={editForm.endAt} onChange={(e)=>setEditForm({...editForm, endAt: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={handleEdit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}



