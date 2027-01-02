// src/lib/firebase-admin.ts
import fs from 'fs';
import path from 'path';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8')
) as { projectId?: string };

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      // Read projectId directly from firebase-applet-config.json.
      // verifyIdToken() validates signatures against Google's public certs over HTTPS and needs zero IAM.
      projectId: firebaseConfig.projectId,
    });

export const adminAuth = getAuth(adminApp);
