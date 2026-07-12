import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { requirePermission } from '../middleware/rbac';
import { listVehicles, exportVehiclesCsv, listVehicleLookup, listAvailableVehicles, getVehicle, createVehicle, updateVehicle, retireVehicle } from '../controllers/vehicleController';
import { ApiError } from '../lib/http';

const router = Router();
const allowedDocumentTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
const parseVehicleDocuments = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedDocumentTypes.has(file.mimetype)) {
      return cb(new ApiError(400, 'Vehicle documents must be PDF, JPG, PNG, or WebP files'));
    }
    cb(null, true);
  },
}).array('documents', 5);

function uploadVehicleDocuments(req: Request, res: Response, next: NextFunction) {
  parseVehicleDocuments(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return next(new ApiError(400, error.message));
    }
    next(error);
  });
}

router.get('/', requirePermission('VEHICLES', 'VIEW'), listVehicles);
router.get('/export/csv', requirePermission('VEHICLES', 'VIEW'), exportVehiclesCsv);
router.get('/lookup', requirePermission('VEHICLES', 'VIEW'), listVehicleLookup);
router.get('/available', requirePermission('VEHICLES', 'VIEW'), listAvailableVehicles);
router.get('/:id', requirePermission('VEHICLES', 'VIEW'), getVehicle);
router.post('/', requirePermission('VEHICLES', 'CREATE'), uploadVehicleDocuments, createVehicle);
router.put('/:id', requirePermission('VEHICLES', 'UPDATE'), updateVehicle);
router.delete('/:id', requirePermission('VEHICLES', 'DELETE'), retireVehicle);
export default router;
