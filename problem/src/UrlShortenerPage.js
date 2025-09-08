import React, { useState, useEffect } from 'react';
import { TextField, Button, Typography, Box, Paper, Grid } from '@mui/material';

const MAX_URLS = 5;
const DEFAULT_VALIDITY_MINUTES = 30;

function getMappings() {
  return JSON.parse(localStorage.getItem('urlMappings') || '{}');
}

function saveMappings(mappings) {
  localStorage.setItem('urlMappings', JSON.stringify(mappings));
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function generateShortcode(existing) {
  let code;
  do {
    code = Math.random().toString(36).substring(2, 8);
  } while (existing[code]);
  return code;
}

function UrlShortenerPage() {
  const [inputs, setInputs] = useState(Array(MAX_URLS).fill({ url: '', validity: '', shortcode: '' }));
  const [errors, setErrors] = useState(Array(MAX_URLS).fill(''));
  const [shortened, setShortened] = useState([]);
  const [allMappings, setAllMappings] = useState({});

  useEffect(() => {
    setAllMappings(getMappings());
  }, []);

  const handleInputChange = (idx, field, value) => {
    const newInputs = inputs.map((input, i) => i === idx ? { ...input, [field]: value } : input);
    setInputs(newInputs);
  };

  const handleShorten = () => {
    const newErrors = Array(MAX_URLS).fill('');
    const results = [];
    let mappings = getMappings();
    inputs.forEach((input, idx) => {
      if (!input.url) return;
      if (!isValidUrl(input.url)) {
        newErrors[idx] = 'Invalid URL.';
        return;
      }
      let validity = parseInt(input.validity);
      if (input.validity && (isNaN(validity) || validity <= 0)) {
        newErrors[idx] = 'Validity must be a positive integer.';
        return;
      }
      validity = validity || DEFAULT_VALIDITY_MINUTES;
      let code = input.shortcode ? input.shortcode.trim() : '';
      if (code) {
        if (mappings[code]) {
          newErrors[idx] = 'Custom shortcode already exists.';
          return;
        }
        if (!/^[a-zA-Z0-9_-]{4,}$/.test(code)) {
          newErrors[idx] = 'Shortcode must be at least 4 characters, alphanumeric or -/_.';
          return;
        }
      } else {
        code = generateShortcode(mappings);
      }
      const now = Date.now();
      const expiry = now + validity * 60000;
      mappings[code] = {
        longUrl: input.url,
        created: now,
        expiry,
        clicks: [],
      };
      results.push({
        shortcode: code,
        longUrl: input.url,
        created: now,
        expiry,
      });
    });
    setErrors(newErrors);
    if (results.length) {
      saveMappings(mappings);
      setShortened(results);
      setAllMappings(mappings);
    }
  };

  return (
    <Box mt={4}>
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>URL Shortener</Typography>
        <Grid container spacing={2}>
          {inputs.map((input, idx) => (
            <Grid item xs={12} key={idx}>
              <Box mb={2}>
                <Typography variant="subtitle1">URL #{idx + 1}</Typography>
                <TextField
                  label="Long URL"
                  variant="outlined"
                  fullWidth
                  value={input.url}
                  onChange={e => handleInputChange(idx, 'url', e.target.value)}
                  sx={{ mb: 1 }}
                />
                <TextField
                  label="Validity (minutes)"
                  variant="outlined"
                  type="number"
                  value={input.validity}
                  onChange={e => handleInputChange(idx, 'validity', e.target.value)}
                  sx={{ mb: 1, mr: 1 }}
                />
                <TextField
                  label="Custom Shortcode (optional)"
                  variant="outlined"
                  value={input.shortcode}
                  onChange={e => handleInputChange(idx, 'shortcode', e.target.value)}
                  sx={{ mb: 1 }}
                />
                {errors[idx] && <Typography color="error">{errors[idx]}</Typography>}
              </Box>
            </Grid>
          ))}
        </Grid>
        <Button variant="contained" onClick={handleShorten}>Shorten URLs</Button>
        {shortened.length > 0 && (
          <Box mt={3}>
            <Typography variant="h6">Shortened URLs</Typography>
            {shortened.map((item, i) => (
              <Paper key={i} sx={{ p: 2, mt: 2 }}>
                <Typography>Original URL: {item.longUrl}</Typography>
                <Typography>Short URL: <a href={`/${item.shortcode}`}>{window.location.origin + '/' + item.shortcode}</a></Typography>
                <Typography>Created: {new Date(item.created).toLocaleString()}</Typography>
                <Typography>Expires: {new Date(item.expiry).toLocaleString()}</Typography>
              </Paper>
            ))}
          </Box>
        )}
        <Box mt={4}>
          <Typography variant="h6">All Shortened URLs & Analytics</Typography>
          {Object.entries(allMappings).length === 0 && <Typography>No URLs shortened yet.</Typography>}
          {Object.entries(allMappings).map(([code, data]) => (
            <Paper key={code} sx={{ p: 2, mt: 2 }}>
              <Typography>Short URL: <a href={`/${code}`}>{window.location.origin + '/' + code}</a></Typography>
              <Typography>Original URL: {data.longUrl}</Typography>
              <Typography>Created: {new Date(data.created).toLocaleString()}</Typography>
              <Typography>Expires: {new Date(data.expiry).toLocaleString()}</Typography>
              <Typography>Total Clicks: {data.clicks.length}</Typography>
              {data.clicks.length > 0 && (
                <Box mt={1}>
                  <Typography variant="subtitle2">Click Details:</Typography>
                  {data.clicks.map((click, idx) => (
                    <Box key={idx} mb={1}>
                      <Typography>Timestamp: {new Date(click.timestamp).toLocaleString()}</Typography>
                      <Typography>Source: {click.source || 'Direct'}</Typography>
                      <Typography>Location: {click.location || 'Unknown'}</Typography>
                    </Box>
                  ))}
                </Box>
              )}
            </Paper>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}

export default UrlShortenerPage;
