export function requireCategoryScope(req, res, next) {
  const { role, category_id } = req.user;

  if (role === 'super_admin') {
    return next(); // unrestricted access
  }

  if (!category_id) {
    return res.status(403).json({ message: 'Access denied: no category assigned' });
  }

  req.category_id = category_id;
  next();
}


export function requireCategoryMatch(req, res, next) {
  const userCategory = req.user?.category_id;
  const requestedCategory = req.params.authority?.toLowerCase();

  if (req.user.role === 'super_admin') return next();

  if (!userCategory || !requestedCategory) {
    return res.status(403).json({ message: 'Missing category scope' });
  }

  req.db.query(
    'SELECT name FROM category WHERE category_id = $1',
    [userCategory]
  )
    .then((result) => {
      const userCategoryName = result.rows[0]?.name?.toLowerCase();
      if (userCategoryName === requestedCategory) {
        return next();
      } else {
        return res.status(403).json({ message: 'Unauthorized category access' });
      }
    })
    .catch((err) => {
      console.error('Category check failed:', err);
      res.status(500).json({ message: 'Server error validating category' });
    });
}
