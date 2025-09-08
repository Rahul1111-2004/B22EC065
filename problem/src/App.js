

import UrlShortenerPage from './UrlShortenerPage';
import RedirectHandler from './RedirectHandler';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <>
      <CssBaseline />
      <Container maxWidth="md">
        <Routes>
          <Route path="/" element={<UrlShortenerPage />} />
          <Route path=":shortcode" element={<RedirectHandler />} />
        </Routes>
      </Container>
    </>
  );
}

export default App;
