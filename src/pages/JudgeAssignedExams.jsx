import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Typography, Grid, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import api from '../services/api.js';

export default function JudgeAssignedExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get('/api/judges/assigned-exams');
        setExams(data.exams || []);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load assigned exams');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Assigned Exams</Typography>
      <Grid container spacing={2}>
        {exams.map((exam) => (
          <Grid item xs={12} md={6} key={exam._id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{exam.title}</Typography>
                <Typography variant="body2" color="text.secondary">{exam.description}</Typography>
                <Button component={Link} to={`/exams/${exam._id}`} sx={{ mt: 1 }}>Open</Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

