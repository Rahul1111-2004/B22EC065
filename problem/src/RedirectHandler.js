import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Typography from '@mui/material/Typography';

function getMappings() {
  return JSON.parse(localStorage.getItem('urlMappings') || '{}');
}
function saveMappings(mappings) {
  localStorage.setItem('urlMappings', JSON.stringify(mappings));
}

async function getLocation() {
  // using location API to get city and country
  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    return data.city + ', ' + data.country_name;
  } catch {
    return 'Unknown';
  }
}

function RedirectHandler() {
  const { shortcode } = useParams();
  const [error, setError] = useState('');

  useEffect(() => {
    const mappings = getMappings();
    const mapping = mappings[shortcode];
    if (mapping && mapping.longUrl) {
      const now = Date.now();
      if (mapping.expiry && now > mapping.expiry) {
        setError('This short URL has expired.');
        return;
      }
      // logging clicks
      (async () => {
        const location = await getLocation();
        const source = document.referrer || 'Direct';
        mapping.clicks = mapping.clicks || [];
        mapping.clicks.push({
          timestamp: now,
          source,
          location,
        });
        mappings[shortcode] = mapping;
        saveMappings(mappings);
        window.location.replace(mapping.longUrl);
      })();
    } else {
      setError('Short URL not found.');
    }
  }, [shortcode]);

  return error ? (
    <Typography variant="h6" sx={{ mt: 4 }} color="error">
      {error}
    </Typography>
  ) : null;
}

export default RedirectHandler;
