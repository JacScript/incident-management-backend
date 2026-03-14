// import express from 'express'; import { getIncidentsByAuthority } from '../controllers/incidentController.js';
// import { getIncidentById } from '../controllers/incidentController.js';
// import { getTopNotoriousAreas, getIncidentLocations, getTopWards, getIncidentTrends } from '../controllers/incidentController.js';


// const router = express.Router();

// router.get('/incidents/authority/:authority', getIncidentsByAuthority);
// router.get('/incidents/:id', getIncidentById);
// router.get('/top-areas/:authority', getTopNotoriousAreas);
// router.get('/incidents/locations/:authority', getIncidentLocations);
// router.get('/top-wards/:authority', getTopWards);
// router.get('/incidents/trends/:authority', getIncidentTrends);



// export default router;



//above worked. Below is for testing multitenant



import express from 'express'; import { getIncidentsByAuthority } from '../controllers/incidentController.js';
import { getIncidentById } from '../controllers/incidentController.js';
import { getTopNotoriousAreas, getIncidentLocations, getTopWards, getIncidentTrends, listAvailableStaff, assignStaff, getAssignmentHistory, getAssignedIncidents, getAllAssignments, getPublicFeed, getFrequentIncidentCategories } from '../controllers/incidentController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { requireCategoryMatch } from '../middleware/categoryScope.js';

const router = express.Router();

router.get(
  '/incidents/authority/:authority',
  requireAuth,
  requireCategoryMatch,
  getIncidentsByAuthority
);

router.post('/incidents/:id/assign', requireAuth, assignStaff);
router.get('/incidents/staff', requireAuth, listAvailableStaff);
router.get('/assignments', requireAuth, getAllAssignments);
router.get('/incidents/:id/assignments', requireAuth, getAssignmentHistory);
router.get('/staff/incidents', requireAuth, getAssignedIncidents);
router.get('/incidents/public-feed', getPublicFeed);
// router.get('/incidents/frequent/:authority', getFrequentIncidentTypes);
// Example route setup
router.get('/incidents/frequent-categories/:authority', getFrequentIncidentCategories);


router.get(
  '/incidents/:id',
  requireAuth,
//   requireCategoryMatch,
  getIncidentById
);

router.get(
  '/top-areas/:authority',
  requireAuth,
  //requireCategoryMatch,
  getTopNotoriousAreas
);

router.get(
  '/incidents/locations/:authority',
  requireAuth,
  //requireCategoryMatch,
  getIncidentLocations
);

router.get(
  '/incidents/top-wards/:authority',
  requireAuth,
  //requireCategoryMatch,
  getTopWards
);

router.get(
  '/incidents/trends/:authority',
  requireAuth,
  //requireCategoryMatch,
  getIncidentTrends
);



export default router;