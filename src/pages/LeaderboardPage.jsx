import React, { useEffect, useMemo, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Table, TableHead, TableRow, TableCell, TableBody, Paper, Stack, Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Chip, Avatar, Tooltip, Divider } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [leaderboards, setLeaderboards] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isJudge = user?.role === 'judge';
  const isAcademyOrManager = ['academy', 'exam_manager'].includes(user?.role);
  const [editOpen, setEditOpen] = useState(false);
  const [editExam, setEditExam] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', venue: '', startAt: '', endAt: '' });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/api/exams');
        setExams(data.exams || []);
        
        // Load leaderboards for all levels
        const lbData = {};
        for (const exam of data.exams || []) {
          for (const level of exam.levels || []) {
            try {
              const { data: lb } = await api.get(`/api/exams/${exam._id}/levels/${level._id}/leaderboard`);
              lbData[`${exam._id}-${level._id}`] = lb;
            } catch (_) {}
          }
        }
        setLeaderboards(lbData);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load leaderboards');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const openEdit = (exam) => {
    setEditExam(exam);
    setEditForm({ title: exam.title || '', description: exam.description || '', venue: exam.venue || '', startAt: exam.startAt ? exam.startAt.slice(0,16) : '', endAt: exam.endAt ? exam.endAt.slice(0,16) : '' });
    setEditOpen(true);
  };

  const saveExam = async () => {
    try {
      const { _id } = editExam;
      const payload = {
        title: editForm.title,
        description: editForm.description,
        venue: editForm.venue,
        startAt: editForm.startAt ? new Date(editForm.startAt).toISOString() : undefined,
        endAt: editForm.endAt ? new Date(editForm.endAt).toISOString() : undefined,
      };
      const { data } = await api.put(`/api/exams/${_id}`, payload);
      setExams((prev) => prev.map((e) => (e._id === _id ? data.exam : e)));
      setEditOpen(false);
    } catch (err) {
      alert(err?.response?.data?.message || 'Update failed');
    }
  };

  const deleteExam = async (exam) => {
    if (!confirm('Delete this exam?')) return;
    try {
      await api.delete(`/api/exams/${exam._id}`);
      setExams((prev) => prev.filter((e) => e._id !== exam._id));
    } catch (err) {
      alert(err?.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4">Leaderboards</Typography>
        <Typography variant="body1" color="text.secondary">Track rankings across exams and levels in real time.</Typography>
      </Box>
      <Grid container spacing={3}>
        {exams.map((exam) => (
          <Grid item xs={12} key={exam._id}>
            <Card elevation={3}>
              <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ bgcolor: 'primary.main' }}>{(exam.title || 'E').slice(0,1).toUpperCase()}</Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{exam.title}</Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip size="small" label={exam.status || 'draft'} color={exam.status === 'published' ? 'success' : (exam.status === 'open' ? 'primary' : 'default')} variant={exam.status === 'draft' ? 'outlined' : 'filled'} />
                        {exam.venue && <Chip size="small" label={exam.venue} variant="outlined" />}
                        {exam.createdBy?.name && (
                          <Tooltip title={`Created by ${exam.createdBy.name}`}> 
                            <Chip size="small" label={`by ${exam.createdBy.name}`} />
                          </Tooltip>
                        )}
                      </Stack>
                    </Box>
                  </Stack>
                  <Typography variant="caption" color="text.secondary">{exam.startAt ? new Date(exam.startAt).toLocaleString() : ''}</Typography>
                </Stack>
                {exam.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{exam.description}</Typography>
                )}
                {isAcademyOrManager && (
                  <Box sx={{ my: 1 }}>
                    <Typography variant="subtitle2" gutterBottom>Judges</Typography>
                    <Box display="flex" gap={1} flexWrap="wrap">
                      {(exam.judges || []).length ? (
                        (exam.judges).map((j) => (
                          <Chip key={j._id || j} label={(j.name ? `${j.name}` : 'Judge') + (j._id ? ` — ${j._id}` : '')} />
                        ))
                      ) : (
                        <Typography variant="body2" color="text.secondary">No judges assigned</Typography>
                      )}
                    </Box>
                  </Box>
                )}
                <Divider sx={{ my: 1.5 }} />
                {(exam.levels || []).map((level) => {
                  const lbKey = `${exam._id}-${level._id}`;
                  const lb = leaderboards[lbKey];
                  return (
                    <Paper key={level._id} sx={{ p: 2.5, mt: 2, borderRadius: 3, background: 'linear-gradient(180deg, #ffffff 0%, #fafbff 100%)' }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{level.name}</Typography>
                        <Chip size="small" label={`Participants: ${lb?.leaderboard?.length || 0}`} variant="outlined" />
                      </Stack>
                      <Table size="small" sx={{ '& th': { fontWeight: 700 }, '& td, & th': { fontSize: 14 } }}>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f5f6ff' }}>
                            <TableCell width={80}>Rank</TableCell>
                            <TableCell>Participant</TableCell>
                            <TableCell align="right" width={120}>Score</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(lb?.leaderboard || []).map((row, idx) => (
                            <TableRow key={row.participantId} hover sx={{ '&:nth-of-type(odd)': { backgroundColor: '#fbfbfe' } }}>
                              <TableCell>
                                <Chip size="small" color={idx === 0 ? 'primary' : (idx === 1 ? 'secondary' : 'default')} label={idx + 1} />
                              </TableCell>
                              <TableCell>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Avatar sx={{ width: 28, height: 28, fontSize: 14 }}>{(row.name || 'U').slice(0,1).toUpperCase()}</Avatar>
                                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.name}</Typography>
                                  <Typography variant="caption" color="text.secondary">{row.participantId}</Typography>
                                </Stack>
                              </TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700 }}>{row.value}</TableCell>
                            </TableRow>
                          ))}
                          {!(lb?.leaderboard || []).length && (
                            <TableRow>
                              <TableCell colSpan={3}>
                                <Typography variant="body2" color="text.secondary">No scores yet</Typography>
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </Paper>
                  );
                })}
                {(isAcademyOrManager || (isJudge && (exam.judges || []).some((j) => (j._id || j) === user?.id || (j._id || j) === user?._id) && exam.status !== 'published')) && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                    <Button size="small" startIcon={<EditIcon />} onClick={() => openEdit(exam)}>Edit exam</Button>
                    <Button size="small" color="error" startIcon={<DeleteIcon />} onClick={() => deleteExam(exam)}>Delete exam</Button>
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Edit Exam</DialogTitle>
        <DialogContent>
          <TextField margin="normal" fullWidth label="Title" value={editForm.title} onChange={(e)=>setEditForm({...editForm, title: e.target.value})} />
          <TextField margin="normal" fullWidth multiline minRows={3} label="Description" value={editForm.description} onChange={(e)=>setEditForm({...editForm, description: e.target.value})} />
          <TextField margin="normal" fullWidth label="Venue" value={editForm.venue} onChange={(e)=>setEditForm({...editForm, venue: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="Start Date & Time" InputLabelProps={{ shrink: true }} value={editForm.startAt} onChange={(e)=>setEditForm({...editForm, startAt: e.target.value})} />
          <TextField margin="normal" fullWidth type="datetime-local" label="End Date & Time" InputLabelProps={{ shrink: true }} value={editForm.endAt} onChange={(e)=>setEditForm({...editForm, endAt: e.target.value})} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveExam} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}


