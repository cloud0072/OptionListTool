import Link from 'next/link';
import { Box, Typography, Button, Container } from '@mui/material';

export default function NotFound() {
  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Box sx={{ textAlign: 'center' }}>
        <Typography variant="h1" component="h1" sx={{ fontSize: '6rem', fontWeight: 'bold', color: 'primary.main' }}>
          404
        </Typography>
        <Typography variant="h4" component="h2" gutterBottom>
          页面未找到
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          抱歉，您访问的页面不存在。
        </Typography>
        <Button
          component={Link}
          href="/"
          variant="contained"
          size="large"
        >
          返回首页
        </Button>
      </Box>
    </Container>
  );
} 