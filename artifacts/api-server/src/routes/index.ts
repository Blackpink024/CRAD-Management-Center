import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import researchRouter from "./research.js";
import paymentsRouter from "./payments.js";
import reviewsRouter from "./reviews.js";
import eventsRouter from "./events.js";
import announcementsRouter from "./announcements.js";
import notificationsRouter from "./notifications.js";
import repositoryRouter from "./repository.js";
import reportsRouter from "./reports.js";
import auditRouter from "./audit.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/research", researchRouter);
router.use("/payments", paymentsRouter);
router.use("/reviews", reviewsRouter);
router.use("/events", eventsRouter);
router.use("/announcements", announcementsRouter);
router.use("/notifications", notificationsRouter);
router.use("/repository", repositoryRouter);
router.use("/reports", reportsRouter);
router.use("/audit-logs", auditRouter);

export default router;
