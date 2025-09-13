import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Box, Typography, List, ListItem, ListItemText, Button } from '@mui/material';
import api from '../services/api.js';

export default function JudgeLevelParticipants() {
  const { examId, levelId } = useParams();
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/api/judges/${examId}/levels/${levelId}/participants`);
        setParticipants(data.participants || []);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load participants');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [examId, levelId]);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Level Participants</Typography>
      <List>
        {participants.map((p) => (
          <ListItem key={p._id} divider secondaryAction={<Button component={Link} to={`/judge/${examId}/levels/${levelId}/participants/${p._id}/score`}>Score</Button>}>
            <ListItemText primary={p.name || p.email || p._id} secondary={`ID: ${p._id}`} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
