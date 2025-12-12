export default function verificarAdmin(req, res, next) {
  try {
    const user = req.usuario || req.user;
    if (!user || user.rol !== 'admin') {
      req.flash('error', 'No tienes permisos de administrador');
      return res.redirect('/');
    }
    return next();
  } catch (error) {
    console.error('Error en verificarAdmin:', error);
    req.flash('error', 'Error de autorización');
    return res.redirect('/');
  }
}
