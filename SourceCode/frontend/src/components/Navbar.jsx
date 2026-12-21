import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AppBar, Badge, Box, Button, IconButton, Menu, MenuItem, Toolbar, Typography } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const handleLogout = () => {
    setAnchor(null);
    logout();
    navigate('/');
  };

  return (
    <AppBar position="sticky" color="primary" elevation={0}>
      <Toolbar sx={{ gap: 1, maxWidth: 1200, width: '100%', mx: 'auto' }}>
        <Typography
          variant="h5"
          component={RouterLink}
          to="/"
          sx={{ color: '#fff', textDecoration: 'none', mr: 2, fontWeight: 800 }}
        >
          patili<Box component="span" sx={{ color: colors.signal }}>.</Box>
        </Typography>

        <Button color="inherit" component={RouterLink} to="/">Ürünler</Button>
        {user && <Button color="inherit" component={RouterLink} to="/orders">Siparişlerim</Button>}
        {isAdmin && <Button color="inherit" component={RouterLink} to="/admin">Yönetim</Button>}

        <Box sx={{ flex: 1 }} />

        <IconButton color="inherit" component={RouterLink} to="/cart" aria-label="Sepet">
          <Badge badgeContent={count} color="secondary">
            <ShoppingCartOutlinedIcon />
          </Badge>
        </IconButton>

        {user ? (
          <>
            <Button
              color="inherit"
              startIcon={<PersonOutlineIcon />}
              onClick={(e) => setAnchor(e.currentTarget)}
              sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
            >
              {user.fullName}
            </Button>
            <IconButton
              color="inherit"
              aria-label="Hesap menüsü"
              onClick={(e) => setAnchor(e.currentTarget)}
              sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
            >
              <PersonOutlineIcon />
            </IconButton>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
              <MenuItem disabled>{user.email}</MenuItem>
              <MenuItem onClick={handleLogout}>Çıkış yap</MenuItem>
            </Menu>
          </>
        ) : (
          <Button variant="contained" color="secondary" component={RouterLink} to="/login">
            Giriş yap
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
