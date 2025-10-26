import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  Typography,
  CircularProgress,
  Alert,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { trademarkService } from '../../services/trademarkService';

const ExistingTrademarkCheck = ({ onComplete }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    image: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      image: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.image) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('image', formData.image);

      const response = await trademarkService.checkExistingTrademark(data);
      setResults(response);
      
      if (onComplete) {
        onComplete(response);
      }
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
      <Typography variant="h6" gutterBottom>
        Check Existing Trademarks
      </Typography>

      <form onSubmit={handleSubmit}>
        <Box display="flex" flexDirection="column" gap={2} mb={3}>
          <TextField
            name="name"
            label="Trademark Name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />

          <TextField
            name="description"
            label="Description"
            value={formData.description}
            onChange={handleInputChange}
            multiline
            rows={3}
          />

          <FormControl required>
            <InputLabel>Category</InputLabel>
            <Select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              label="Category"
            >
              <MenuItem value="Logo">Logo</MenuItem>
              <MenuItem value="Word Mark">Word Mark</MenuItem>
              <MenuItem value="Service Mark">Service Mark</MenuItem>
              <MenuItem value="Trade Dress">Trade Dress</MenuItem>
              <MenuItem value="Sound Mark">Sound Mark</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            component="label"
          >
            Upload Trademark Image
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={handleImageChange}
            />
          </Button>
          {formData.image && (
            <Typography variant="body2" color="textSecondary">
              Selected file: {formData.image.name}
            </Typography>
          )}
        </Box>

        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={loading}
          fullWidth
        >
          Check for Existing Trademarks
        </Button>
      </form>

      {loading && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}

      {results && (
        <Box mt={4}>
          <Alert 
            severity={results.hasPotentialConflicts ? "warning" : "success"}
            sx={{ mb: 2 }}
          >
            {results.recommendation}
          </Alert>

          {results.conflicts.map((item, index) => (
            <Card key={index} sx={{ mb: 2, p: 2 }}>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography variant="subtitle1">
                    {item.trademark.name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Category: {item.trademark.category}
                  </Typography>
                  {item.warning && (
                    <Typography color="error">
                      Warning: {item.warning}
                    </Typography>
                  )}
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
        </Box>
      )}
    </Box>
  );
};

export default ExistingTrademarkCheck;
