import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Button, TextField, Typography, Paper, Stack, Grid, Switch, FormControlLabel, Divider } from '@mui/material';
import api from '../services/api.js';

export default function ScoreForm() {
  const { examId, levelId, participantId } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState(null);
  const [loadingLevel, setLoadingLevel] = useState(true);
  const [scores, setScores] = useState({ total: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLevel = async () => {
      setLoadingLevel(true);
      try {
        const { data } = await api.get(`/api/judges/${examId}/levels/${levelId}/participants`);
        setLevel(data.level);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load level');
      } finally {
        setLoadingLevel(false);
      }
    };
    loadLevel();
  }, [examId, levelId]);

  const method = useMemo(() => level?.scoringMethod || 'percentage', [level]);

  // Boolean scoring state
  const [boolItems, setBoolItems] = useState([{ name: 'Component 1', pass: false }]);

  const addBoolItem = () => setBoolItems((prev) => [...prev, { name: `Component ${prev.length + 1}`, pass: false }]);
  const updateBoolItem = (idx, updates) => setBoolItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...updates } : it)));
  const removeBoolItem = (idx) => setBoolItems((prev) => prev.filter((_, i) => i !== idx));

  // Dressage scoring state
  const [criteria, setCriteria] = useState({ gait: '', suppleness: '', obedience: '', responsiveness: '', balance: '' });
  const [collectives, setCollectives] = useState({ harmony: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let payload;
      if (method === 'boolean') {
        payload = { scores: { components: boolItems } };
      } else if (method === 'dressage') {
        const toNumber = (v) => (v === '' ? '' : Number(v));
        payload = {
          scores: {
            criteria: Object.fromEntries(Object.entries(criteria).map(([k, v]) => [k, toNumber(v)])),
            collectives: Object.fromEntries(Object.entries(collectives).map(([k, v]) => [k, toNumber(v)])),
          }
        };
      } else {
        payload = { scores };
      }
      await api.post(`/api/judges/${examId}/levels/${levelId}/participants/${participantId}/score`, payload);
      navigate(-1);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save score');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>Submit Score</Typography>
      {loadingLevel ? (
        <Typography>Loading...</Typography>
      ) : (
        <Box component="form" onSubmit={handleSubmit}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Scoring method: {method}
          </Typography>
          {method === 'boolean' && (
            <Stack spacing={2}>
              {boolItems.map((item, idx) => (
                <Grid container spacing={1} alignItems="center" key={idx}>
                  <Grid item xs={8} sm={9}>
                    <TextField fullWidth label={`Component ${idx + 1} Name`} value={item.name} onChange={(e) => updateBoolItem(idx, { name: e.target.value })} />
                  </Grid>
                  <Grid item xs={4} sm={3}>
                    <FormControlLabel control={<Switch checked={item.pass} onChange={(e) => updateBoolItem(idx, { pass: e.target.checked })} />} label={item.pass ? 'Pass' : 'Fail'} />
                  </Grid>
                  <Grid item xs={12}>
                    <Button size="small" color="error" onClick={() => removeBoolItem(idx)}>Remove</Button>
                  </Grid>
                  <Grid item xs={12}>
                    <Divider />
                  </Grid>
                </Grid>
              ))}
              <Button onClick={addBoolItem}>Add Component</Button>
            </Stack>
          )}

          {method === 'dressage' && (
            <Stack spacing={2}>
              <Typography variant="subtitle1">Criteria (0–10, half points allowed)</Typography>
              <Grid container spacing={2}>
                {Object.keys(criteria).map((key) => (
                  <Grid item xs={12} sm={6} md={4} key={key}>
                    <TextField fullWidth type="number" inputProps={{ step: 0.5, min: 0, max: 10 }} label={key[0].toUpperCase() + key.slice(1)} value={criteria[key]} onChange={(e) => setCriteria({ ...criteria, [key]: e.target.value })} />
                  </Grid>
                ))}
              </Grid>
              <Typography variant="subtitle1">Collective Marks</Typography>
              <Grid container spacing={2}>
                {Object.keys(collectives).map((key) => (
                  <Grid item xs={12} sm={6} md={4} key={key}>
                    <TextField fullWidth type="number" inputProps={{ step: 0.5, min: 0, max: 10 }} label={key[0].toUpperCase() + key.slice(1)} value={collectives[key]} onChange={(e) => setCollectives({ ...collectives, [key]: e.target.value })} />
                  </Grid>
                ))}
              </Grid>
            </Stack>
          )}

          {method !== 'boolean' && method !== 'dressage' && (
            <Stack spacing={2}>
              <TextField label="Total Score (0–100)" type="number" inputProps={{ step: 0.1, min: 0, max: 100 }} value={scores.total} onChange={(e) => setScores({ ...scores, total: e.target.value })} />
            </Stack>
          )}

          {error && <Typography color="error" sx={{ mt: 2 }}>{error}</Typography>}
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button type="submit" variant="contained" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
            <Button variant="outlined" onClick={() => navigate(-1)}>Cancel</Button>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}

