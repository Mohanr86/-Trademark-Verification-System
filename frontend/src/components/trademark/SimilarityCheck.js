import React, { useState } from 'react';
import { Box, Card, Typography, CircularProgress, Button, Dialog, DialogTitle, DialogContent } from '@mui/material';
import { trademarkService } from '../../services/trademarkService';
import ExistingTrademarkCheck from './ExistingTrademarkCheck';

const SimilarityCheck = ({ trademark }) => {
  const [loading, setLoading] = useState(false);
  const [similarities, setSimilarities] = useState([]);
  const [error, setError] = useState(null);
  const [openCheckDialog, setOpenCheckDialog] = useState(false);

  const checkSimilarity = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await trademarkService.checkSimilarity(trademark._id);
      setSimilarities(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderSimilarityScore = (score) => {
    const percentage = Math.round(score * 100);
    const color = percentage > 70 ? 'error' : 
                 percentage > 40 ? 'warning' : 'success';

    return (
      <Box display="flex" alignItems="center">
        <CircularProgress 
          variant="determinate" 
          value={percentage} 
          color={color} 
          size={40}
        />
        <Typography ml={1}>
          {percentage}% Similar
        </Typography>
      </Box>
    );
  };

  return (
    <Box>
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">
          Trademark Similarity Check
        </Typography>
        <Box display="flex" gap={2}>
          <Button 
            variant="outlined" 
            color="primary" 
            onClick={() => setOpenCheckDialog(true)}
          >
            Check New Trademark
          </Button>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={checkSimilarity}
            disabled={loading}
          >
            Check Similar Trademarks
          </Button>
        </Box>
      </Box>
      
      {loading && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      )}
      
      {error && (
        <Typography color="error" mb={2}>
          Error: {error}
        </Typography>
      )}
      
      {similarities.map((item) => (
        <Card key={item.trademark._id} sx={{ mb: 2, p: 2 }}>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography variant="subtitle1">
                {item.trademark.name}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Category: {item.trademark.category}
              </Typography>
            </Box>
            
            <Box>
              {renderSimilarityScore(item.similarity.overallSimilarity)}
              <Typography variant="body2">
                Visual: {Math.round(item.similarity.details.visualSimilarity * 100)}%
              </Typography>
              <Typography variant="body2">
                Text: {Math.round(item.similarity.details.textSimilarity * 100)}%
              </Typography>
            </Box>
          </Box>
        </Card>
      ))}
      
      {similarities.length === 0 && !loading && (
        <Typography color="textSecondary" textAlign="center">
          No similar trademarks found. Click "Check Similar Trademarks" to start the comparison.
        </Typography>
      )}

      <Dialog 
        open={openCheckDialog} 
        onClose={() => setOpenCheckDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Check New Trademark
        </DialogTitle>
        <DialogContent>
          <ExistingTrademarkCheck 
            onComplete={(results) => {
              setOpenCheckDialog(false);
              // Handle results if needed
            }}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default SimilarityCheck;
