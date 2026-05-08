import { Box, Typography, Container } from '@mui/material'

function App() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          PsychoSupport Center
        </Typography>
        <Typography variant="body1">
          Migration in progress...
        </Typography>
      </Box>
    </Container>
  )
}

export default App
