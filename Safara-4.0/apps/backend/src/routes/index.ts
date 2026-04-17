import { Router } from 'express';
import { router as auth } from '../modules/auth/auth.routes.js';
import { router as pid } from '../modules/pid/pid.routes.js';
import { router as pidDocs } from '../modules/pid/docs.routes.js';
import { router as tourist } from '../modules/tourist/tourist.routes.js';
import { router as userDocs } from "../modules/userdocs/userdocs.routes.js";
import { router as chatbot } from "../modules/chatbot/chatbot.routes.js";
import { router as sos } from '../modules/sos/sos.routes.js';
import { router as emergencyContacts } from '../modules/sos/emergency-contacts.routes.js';
import { router as features } from '../modules/features/features.routes.js';

export const router = Router();
router.use('/v1/auth', auth);
router.use('/v1/pid', pid);
router.use('/v1/sos', sos);
router.use('/v1/emergency-contacts', emergencyContacts);

router.use('/v1/tourist', tourist);
router.use('/v1/pid/docs', pidDocs);
router.use("/v1/docs", userDocs);
router.use('/v1/chat', chatbot);
router.use('/v1/features', features);



