import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Button, Chip, Grid, IconButton, List, ListItem, ListItemText, MenuItem, Paper, TextField, Typography, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ExamDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [exam, setExam] = useState(null);
  const [error, setError] = useState('');

  const [judgeIdsText, setJudgeIdsText] = useState('');
  const [judgesCatalog, setJudgesCatalog] = useState([]);
  const [newLevel, setNewLevel] = useState({ name: '', description: '', scoringMethod: 'dressage' });
  const [selectedJudgeIds, setSelectedJudgeIds] = useState([]);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '' });


  const canManage = useMemo(() => ['academy', 'exam_manager'].includes(user?.role), [user]);
  const isAssignedJudge = useMemo(() => user?.role === 'judge' && (exam?.judges || []).some((j) => (j._id || j) === user?.id || (j._id || j) === user?._id), [user, exam]);
  const isParticipant = useMemo(() => user?.role === 'participant', [user]);
  const isPublished = exam?.status === 'published';

  const loadExam = async () => {
    try {
      const { data } = await api.get(`/api/exams/${id}`);
      setExam(data.exam);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load exam');
    }
  };

  const loadJudges = async () => {
    if (!canManage) return;
    try {
      const { data } = await api.get('/api/judges');
      setJudgesCatalog(data.judges || []);
    } catch (err) {}
  };


  useEffect(() => { loadExam(); }, [id]);
  useEffect(() => { loadJudges(); }, [canManage]);

  const openEdit = () => {
    setEditForm({ title: exam?.title || '', description: exam?.description || '' });
    setEditOpen(true);
  };

  const saveExam = async () => {
    try {
      const { data } = await api.put(`/api/exams/${id}`, editForm);
      setExam(data.exam);
      setEditOpen(false);
    } catch (err) {
      alert(err?.response?.data?.message || 'Update failed');
    }
  };

  const deleteExam = async () => {
    if (!confirm('Delete this exam?')) return;
    try {
      await api.delete(`/api/exams/${id}`);
      navigate('/exams');
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete failed');
    }
  };

  const publish = async () => {
    try {
      await api.put(`/api/exams/${id}/publish`);
      await loadExam();
    } catch (err) {
      alert(err?.response?.data?.message || 'Publish failed');
    }
  };

  const assignJudges = async () => {
    const inputIds = selectedJudgeIds;
    const current = (exam?.judges || []).length;
    if (current + inputIds.length > 2) {
      alert('You can assign at most 2 judges in total');
      return;
    }
    try {
      const { data } = await api.post(`/api/exams/${id}/assign-judges`, { judgeIds: inputIds });
      await loadExam();
      setSelectedJudgeIds([]);
      const assigned = (data?.judges || []).map((j) => j.name ? `${j.name} (${j.email})` : j._id || j).join(', ');
      alert(assigned ? `Judges assigned: ${assigned}` : (data?.message || 'Judges assigned'));
    } catch (err) {
      alert(err?.response?.data?.message || 'Assign failed');
    }
  };

  const addLevel = async () => {
    try {
      await api.post(`/api/exams/${id}/levels`, newLevel);
      await loadExam();
      setNewLevel({ name: '', description: '', scoringMethod: 'boolean' });
    } catch (err) {
      alert(err?.response?.data?.message || 'Add level failed');
    }
  };

  const updateLevel = async (levelId, updates) => {
    try {
      await api.put(`/api/exams/${id}/levels/${levelId}`, updates);
      await loadExam();
    } catch (err) {
      alert(err?.response?.data?.message || 'Update level failed');
    }
  };

  const deleteLevel = async (levelId) => {
    if (!confirm('Delete this level?')) return;
    try {
      await api.delete(`/api/exams/${id}/levels/${levelId}`);
      await loadExam();
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete level failed');
    }
  };

  // Pre-registration confirmation dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);

  const openRegisterConfirm = () => {
    if (isPublished) {
      alert('Registration for the exam is closed');
      return;
    }
    setConfirmOpen(true);
  };

  const confirmRegister = async () => {
    try {
      await api.post(`/api/exams/${id}/register`);
      setConfirmOpen(false);
      alert('Participant registered');
      await loadExam();
    } catch (err) {
      alert(err?.response?.data?.message || 'Registration failed');
    }
  };

  if (!exam) return <Typography>{error || 'Loading...'}</Typography>;

  return (
    <Box>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography variant="h4" gutterBottom>{exam.title}</Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>{exam.description}</Typography>
          <Typography variant="subtitle2" gutterBottom>
            Created by: {exam.createdBy?.name} ({exam.createdBy?.email})
          </Typography>
          <Typography variant="caption">Status: {exam.status}</Typography>
        </Box>
        {(canManage || (isAssignedJudge && !isPublished)) && (
          <Box>
            {!isPublished && <Button variant="outlined" onClick={publish} sx={{ mr: 1 }}>Publish</Button>}
            <IconButton onClick={openEdit} aria-label="edit"><EditIcon /></IconButton>
            <IconButton onClick={deleteExam} aria-label="delete" color="error"><DeleteIcon /></IconButton>
          </Box>
        )}
      </Box>

      {isParticipant && (
        <Box my={2}>
          <Button variant="contained" onClick={openRegisterConfirm} disabled={isPublished}>Register for this Exam</Button>
        </Box>
      )}

      <Paper sx={{ p: 2, my: 2 }}>
        <Typography variant="h6">Judges</Typography>
        <Box my={1} display="flex" gap={1} flexWrap="wrap">
          {(exam.judges || []).map((j) => (
            <Chip key={j._id || j} label={j.name ? `${j.name} (${j.email}) - ${j._id}` : j} />
          ))}
        </Box>
        {canManage && (
          <Box mt={1}>
            <Box display="flex" gap={1}>
              <TextField
                select
                fullWidth
                SelectProps={{ multiple: true, renderValue: (selected) => selected.map((id) => {
                  const j = judgesCatalog.find(x => x.id === id);
                  return j ? `${j.name}` : id;
                }).join(', ') }}
                label="Select judges (max 2 total)"
                value={selectedJudgeIds}
                onChange={(e) => {
                  const value = Array.isArray(e.target.value) ? e.target.value : [e.target.value];
                  if (value.length > 2) {
                    alert('You can select at most 2 judges');
                    return;
                  }
                  setSelectedJudgeIds(value);
                }}
              >
                {judgesCatalog.map((j) => (
                  <MenuItem key={j.id} value={j.id}>
                    {j.id} — {j.name}
                  </MenuItem>
                ))}
              </TextField>
              <Button variant="contained" onClick={assignJudges}>Assign</Button>
            </Box>
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 2, my: 2 }}>
        <Typography variant="h6">Levels</Typography>
        {(exam.participants || []).length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>Registered Participants:</Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {(exam.participants || []).map((p) => (
                <Chip key={p._id || p} label={p.name ? `${p.name} (${p._id})` : p} />
              ))}
            </Box>
          </Box>
        )}
        <List>
          {(exam.levels || []).map((lvl) => (
            <ListItem key={lvl._id} divider secondaryAction={canManage && (
              <Box display="flex" gap={1}>
                <Button size="small" onClick={() => updateLevel(lvl._id, { name: prompt('New name', lvl.name) || lvl.name, description: prompt('New description', lvl.description || '') || lvl.description })}>Edit</Button>
                <Button size="small" color="error" onClick={() => deleteLevel(lvl._id)}>Delete</Button>
              </Box>
            )}>
              <ListItemText primary={`${lvl.name}`} secondary={lvl.description} />
            </ListItem>
          ))}
        </List>
        {canManage && (
          <Grid container spacing={1} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField fullWidth label="Level name" value={newLevel.name} onChange={(e)=>setNewLevel({...newLevel, name: e.target.value})} />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField fullWidth label="Description" value={newLevel.description} onChange={(e)=>setNewLevel({...newLevel, description: e.target.value})} />
            </Grid>
            <Grid item xs={12} md={2}>
              <TextField select fullWidth label="Scoring" value={newLevel.scoringMethod} onChange={(e)=>setNewLevel({...newLevel, scoringMethod: e.target.value})}>
                <MenuItem value="boolean">Boolean</MenuItem>
                <MenuItem value="dressage">Dressage</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" onClick={addLevel}>Add Level</Button>
            </Grid>
          </Grid>
        )}
      </Paper>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Exam</DialogTitle>
        <DialogContent>
          <TextField margin="normal" fullWidth label="Title" value={editForm.title} onChange={(e)=>setEditForm({...editForm, title: e.target.value})} />
          <TextField margin="normal" fullWidth multiline minRows={3} label="Description" value={editForm.description} onChange={(e)=>setEditForm({...editForm, description: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveExam} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Confirm Registration</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle1" gutterBottom>{exam?.title}</Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>{exam?.description}</Typography>
          <Box my={1}>
            <Typography variant="body2"><strong>Center:</strong> {exam?.center || '—'}</Typography>
            <Typography variant="body2"><strong>Venue:</strong> {exam?.venue || '—'}</Typography>
            <Typography variant="body2"><strong>Starts:</strong> {exam?.startAt ? new Date(exam.startAt).toLocaleString() : '—'}</Typography>
            <Typography variant="body2"><strong>Ends:</strong> {exam?.endAt ? new Date(exam.endAt).toLocaleString() : '—'}</Typography>
          </Box>
          <Box mt={1}>
            <Typography variant="subtitle2" gutterBottom>Subjects / Levels</Typography>
            <Box display="flex" gap={1} flexWrap="wrap">
              {(exam?.levels || []).length ? (
                (exam.levels).map((lvl) => (
                  <Chip key={lvl._id} label={lvl.name} />
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">No levels listed</Typography>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={confirmRegister}>Confirm & Register</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}



