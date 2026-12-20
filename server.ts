import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  appendAuditLog,
  computeDashboardSummary,
  loadDatabase,
  saveDatabase,
  toUsdEquivalent,
} from './server/store.ts';
import type {
  CorporateProject,
  CurrencyCode,
  EmployeeRecord,
  ExternalInquiry,
  FinancialRecord,
  JobApplication,
  LegalStatus,
  RoleLevel,
  VaultDocument,
} from './src/types/corporate.ts';

dotenv.config();

const PORT = Number(process.env.PORT ?? 3000);

function getActorMeta(req: express.Request): { actor: string; role: RoleLevel } {
  const actor = String(req.headers['x-fils-actor'] ?? 'Executive Operator').slice(0, 80);
  const role = (String(req.headers['x-fils-role'] ?? 'Group CEO') as RoleLevel) || 'Group CEO';
  return { actor, role };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/corporate', (_req, res) => {
    try {
      const db = loadDatabase();
      const summary = computeDashboardSummary(db);
      res.json({ ...db, summary });
    } catch (err) {
      console.error('Failed to load corporate database:', err);
      res.status(500).json({ error: 'Unable to load corporate database.' });
    }
  });

  app.patch('/api/divisions/:id/compliance', (req, res) => {
    try {
      const db = loadDatabase();
      const division = db.divisions.find((d) => d.id === req.params.id);
      if (!division) {
        res.status(404).json({ error: 'Division not found.' });
        return;
      }

      const { legalStatus, complianceProgress, directorName, allocatedBudgetUsd } = req.body as {
        legalStatus?: LegalStatus;
        complianceProgress?: number;
        directorName?: string;
        allocatedBudgetUsd?: number;
      };

      if (legalStatus) division.legalStatus = legalStatus;
      if (typeof complianceProgress === 'number') {
        division.complianceProgress = Math.max(0, Math.min(100, Math.round(complianceProgress)));
      }
      if (typeof directorName === 'string' && directorName.trim()) {
        division.directorName = directorName.trim();
      }
      if (typeof allocatedBudgetUsd === 'number' && allocatedBudgetUsd >= 0) {
        division.allocatedBudgetUsd = allocatedBudgetUsd;
      }

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'UPDATE_DIVISION_COMPLIANCE',
        'Corporate Divisions',
        `Updated ${division.name} (${division.legalStatus}, ${division.complianceProgress}% compliance).`,
      );
      saveDatabase(db);
      res.json({ division, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to update division:', err);
      res.status(500).json({ error: 'Failed to update division compliance.' });
    }
  });

  app.post('/api/projects', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<CorporateProject>;
      if (!body.title || !body.divisionId || !body.managerName) {
        res.status(400).json({ error: 'Project title, division, and project manager are required.' });
        return;
      }

      const newProject: CorporateProject = {
        id: `prj-${Date.now()}`,
        code: body.code?.trim() || `FILS-${String(db.projects.length + 1).padStart(3, '0')}`,
        title: body.title.trim(),
        divisionId: body.divisionId,
        region: body.region || 'Rwanda (HQ)',
        country: body.country || 'Rwanda',
        managerName: body.managerName.trim(),
        assignedStaffCount: Number(body.assignedStaffCount ?? 3),
        budgetUsd: Number(body.budgetUsd ?? 50000),
        spentUsd: Number(body.spentUsd ?? 0),
        currency: (body.currency as CurrencyCode) || 'USD',
        status: body.status || 'Scoping & Compliance',
        progressPct: Number(body.progressPct ?? 10),
        deadline: body.deadline || '2027-06-30',
        regulatoryGate: body.regulatoryGate?.trim() || 'RDB & Sectoral Compliance Verification',
        milestones: Array.isArray(body.milestones) && body.milestones.length > 0
          ? body.milestones
          : [{ id: `m-${Date.now()}`, title: 'Compliance & Legal Kickoff', dueDate: body.deadline || '2027-03-01', completed: false }],
        updatedAt: new Date().toISOString(),
      };

      db.projects.unshift(newProject);
      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'REGISTER_PROJECT',
        'Project Management',
        `Registered project ${newProject.code}: ${newProject.title} ($${newProject.budgetUsd.toLocaleString()}).`,
      );
      saveDatabase(db);
      res.status(201).json({ project: newProject, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to register project:', err);
      res.status(500).json({ error: 'Failed to register corporate project.' });
    }
  });

  app.patch('/api/projects/:id', (req, res) => {
    try {
      const db = loadDatabase();
      const project = db.projects.find((p) => p.id === req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }

      const { status, progressPct, spentUsd, toggleMilestoneId } = req.body as {
        status?: CorporateProject['status'];
        progressPct?: number;
        spentUsd?: number;
        toggleMilestoneId?: string;
      };

      if (status) project.status = status;
      if (typeof progressPct === 'number') {
        project.progressPct = Math.max(0, Math.min(100, Math.round(progressPct)));
      }
      if (typeof spentUsd === 'number' && spentUsd >= 0) {
        project.spentUsd = spentUsd;
      }
      if (toggleMilestoneId) {
        const milestone = project.milestones.find((m) => m.id === toggleMilestoneId);
        if (milestone) {
          milestone.completed = !milestone.completed;
          const completedCount = project.milestones.filter((m) => m.completed).length;
          project.progressPct = Math.round((completedCount / project.milestones.length) * 100);
        }
      }
      project.updatedAt = new Date().toISOString();

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'UPDATE_PROJECT',
        'Project Management',
        `Updated project ${project.code} (${project.status}, ${project.progressPct}%).`,
      );
      saveDatabase(db);
      res.json({ project, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to update project:', err);
      res.status(500).json({ error: 'Failed to update project.' });
    }
  });

  app.post('/api/financials', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<FinancialRecord>;
      const amount = Number(body.amount);
      if (!body.description || !body.category || !body.currency || Number.isNaN(amount) || amount <= 0) {
        res.status(400).json({ error: 'Valid description, category, currency, and positive amount are required.' });
        return;
      }

      const currency = body.currency as CurrencyCode;
      const usdEquivalent = toUsdEquivalent(amount, currency);
      const { actor, role } = getActorMeta(req);

      const record: FinancialRecord = {
        id: `fin-${Date.now()}`,
        reference: body.reference?.trim() || `TXN-${new Date().getFullYear()}-${String(db.financials.length + 1).padStart(3, '0')}`,
        date: body.date || new Date().toISOString().slice(0, 10),
        divisionId: body.divisionId || 'div-fin',
        category: body.category,
        description: body.description.trim(),
        amount,
        currency,
        usdEquivalent,
        paymentStatus: body.paymentStatus || 'Settled',
        counterparty: body.counterparty?.trim() || 'Corporate Counterparty',
        createdBy: actor,
      };

      db.financials.unshift(record);
      appendAuditLog(
        db,
        actor,
        role,
        'RECORD_FINANCIAL_ENTRY',
        'Financial Management',
        `Recorded ${record.category} (${record.reference}): ${record.amount.toLocaleString()} ${record.currency} (~$${record.usdEquivalent.toLocaleString()} USD).`,
      );
      saveDatabase(db);
      res.status(201).json({ record, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to record financial entry:', err);
      res.status(500).json({ error: 'Failed to record financial entry.' });
    }
  });

  app.post('/api/employees', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<EmployeeRecord>;
      if (!body.fullName || !body.roleTitle || !body.divisionId) {
        res.status(400).json({ error: 'Full name, role title, and division are required.' });
        return;
      }

      const employee: EmployeeRecord = {
        id: `emp-${Date.now()}`,
        employeeCode: `FC-${String(db.employees.length + 1).padStart(4, '0')}`,
        fullName: body.fullName.trim(),
        roleTitle: body.roleTitle.trim(),
        accessLevel: body.accessLevel || 'Employee',
        divisionId: body.divisionId,
        location: body.location?.trim() || 'Kigali, Rwanda',
        employmentType: body.employmentType || 'Full-Time',
        monthlySalaryUsd: Number(body.monthlySalaryUsd ?? 2400),
        attendanceStatus: 'On Duty',
        performanceRating: 'Onboarding',
        trainingCompleted: body.trainingCompleted?.trim() || 'Corporate Governance Orientation',
        joinedDate: new Date().toISOString().slice(0, 10),
      };

      db.employees.unshift(employee);
      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'REGISTER_EMPLOYEE',
        'Human Resources',
        `Registered ${employee.fullName} (${employee.roleTitle}) under ${employee.accessLevel}.`,
      );
      saveDatabase(db);
      res.status(201).json({ employee, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to register employee:', err);
      res.status(500).json({ error: 'Failed to register employee.' });
    }
  });

  app.patch('/api/employees/:id', (req, res) => {
    try {
      const db = loadDatabase();
      const emp = db.employees.find((e) => e.id === req.params.id);
      if (!emp) {
        res.status(404).json({ error: 'Employee not found.' });
        return;
      }

      const { attendanceStatus, performanceRating, trainingCompleted } = req.body as Partial<EmployeeRecord>;
      if (attendanceStatus) emp.attendanceStatus = attendanceStatus;
      if (performanceRating) emp.performanceRating = performanceRating;
      if (trainingCompleted) emp.trainingCompleted = trainingCompleted;

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'UPDATE_HR_RECORD',
        'Human Resources',
        `Updated HR profile for ${emp.fullName} (${emp.attendanceStatus}, ${emp.performanceRating}).`,
      );
      saveDatabase(db);
      res.json({ employee: emp });
    } catch (err) {
      console.error('Failed to update employee:', err);
      res.status(500).json({ error: 'Failed to update employee record.' });
    }
  });

  app.post('/api/applications', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<JobApplication>;
      if (!body.candidateName || !body.email || !body.roleApplied) {
        res.status(400).json({ error: 'Candidate name, email, and role applied are required.' });
        return;
      }

      const application: JobApplication = {
        id: `job-${Date.now()}`,
        candidateName: body.candidateName.trim(),
        email: body.email.trim(),
        roleApplied: body.roleApplied.trim(),
        divisionId: body.divisionId || 'div-tech',
        country: body.country?.trim() || 'Rwanda',
        experienceYears: Number(body.experienceYears ?? 3),
        status: 'Submitted',
        submittedAt: new Date().toISOString(),
      };

      db.jobApplications.unshift(application);
      appendAuditLog(
        db,
        application.candidateName,
        'Employee',
        'SUBMIT_JOB_APPLICATION',
        'Human Resources',
        `Career application received for ${application.roleApplied} (${application.country}).`,
      );
      saveDatabase(db);
      res.status(201).json({ application, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to submit job application:', err);
      res.status(500).json({ error: 'Failed to submit application.' });
    }
  });

  app.patch('/api/applications/:id', (req, res) => {
    try {
      const db = loadDatabase();
      const appRecord = db.jobApplications.find((a) => a.id === req.params.id);
      if (!appRecord) {
        res.status(404).json({ error: 'Application not found.' });
        return;
      }
      const { status } = req.body as { status: JobApplication['status'] };
      if (status) appRecord.status = status;

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'UPDATE_APPLICATION_STAGE',
        'Human Resources',
        `Moved candidate ${appRecord.candidateName} to ${appRecord.status}.`,
      );
      saveDatabase(db);
      res.json({ application: appRecord });
    } catch (err) {
      console.error('Failed to update application:', err);
      res.status(500).json({ error: 'Failed to update application.' });
    }
  });

  app.patch('/api/regions/:id', (req, res) => {
    try {
      const db = loadDatabase();
      const region = db.globalOperations.find((r) => r.id === req.params.id);
      if (!region) {
        res.status(404).json({ error: 'Region not found.' });
        return;
      }
      const { entityStatus, activePartnerships, notes } = req.body as {
        entityStatus?: LegalStatus;
        activePartnerships?: number;
        notes?: string;
      };
      if (entityStatus) region.entityStatus = entityStatus;
      if (typeof activePartnerships === 'number' && activePartnerships >= 0) {
        region.activePartnerships = Math.round(activePartnerships);
      }
      if (typeof notes === 'string') region.notes = notes.trim();

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'UPDATE_GLOBAL_OPERATION',
        'Global Operations',
        `Updated ${region.regionName} (${region.entityStatus}, ${region.activePartnerships} partnerships).`,
      );
      saveDatabase(db);
      res.json({ region, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to update region:', err);
      res.status(500).json({ error: 'Failed to update regional operation.' });
    }
  });

  app.post('/api/inquiries', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<ExternalInquiry>;
      if (!body.organizationName || !body.contactPerson || !body.email || !body.summary) {
        res.status(400).json({ error: 'Organization, contact person, email, and proposal summary are required.' });
        return;
      }

      const inquiry: ExternalInquiry = {
        id: `inq-${Date.now()}`,
        type: body.type || 'Business Partner',
        organizationName: body.organizationName.trim(),
        contactPerson: body.contactPerson.trim(),
        email: body.email.trim(),
        country: body.country?.trim() || 'Rwanda',
        divisionId: body.divisionId || 'div-trade',
        estimatedValueUsd: Number(body.estimatedValueUsd ?? 0),
        summary: body.summary.trim(),
        complianceStatus: 'KYC Pending',
        submittedAt: new Date().toISOString(),
      };

      db.inquiries.unshift(inquiry);
      appendAuditLog(
        db,
        inquiry.contactPerson,
        'Business Partner',
        'SUBMIT_PORTAL_INQUIRY',
        'International Business Portal',
        `Submitted ${inquiry.type} from ${inquiry.organizationName} (${inquiry.country}).`,
      );
      saveDatabase(db);
      res.status(201).json({ inquiry, summary: computeDashboardSummary(db) });
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      res.status(500).json({ error: 'Failed to submit inquiry.' });
    }
  });

  app.patch('/api/inquiries/:id', (req, res) => {
    try {
      const db = loadDatabase();
      const inquiry = db.inquiries.find((i) => i.id === req.params.id);
      if (!inquiry) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }
      const { complianceStatus } = req.body as { complianceStatus: ExternalInquiry['complianceStatus'] };
      if (complianceStatus) inquiry.complianceStatus = complianceStatus;

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'REVIEW_PORTAL_INQUIRY',
        'International Business Portal',
        `Set ${inquiry.organizationName} compliance status to ${inquiry.complianceStatus}.`,
      );
      saveDatabase(db);
      res.json({ inquiry });
    } catch (err) {
      console.error('Failed to update inquiry:', err);
      res.status(500).json({ error: 'Failed to update inquiry.' });
    }
  });

  app.post('/api/documents', (req, res) => {
    try {
      const db = loadDatabase();
      const body = req.body as Partial<VaultDocument>;
      if (!body.title || !body.contentPreview) {
        res.status(400).json({ error: 'Document title and content are required.' });
        return;
      }
      const { actor, role } = getActorMeta(req);
      const doc: VaultDocument = {
        id: `doc-${Date.now()}`,
        title: body.title.trim(),
        category: body.category || 'AI Briefing',
        divisionId: body.divisionId || 'div-fin',
        language: body.language || 'en',
        classification: body.classification || 'Executive Internal',
        createdAt: new Date().toISOString(),
        author: body.author?.trim() || actor,
        contentPreview: body.contentPreview.trim(),
      };
      db.documents.unshift(doc);
      appendAuditLog(
        db,
        actor,
        role,
        'ARCHIVE_VAULT_DOCUMENT',
        'Document Vault',
        `Archived ${doc.category}: ${doc.title}.`,
      );
      saveDatabase(db);
      res.status(201).json({ document: doc });
    } catch (err) {
      console.error('Failed to archive document:', err);
      res.status(500).json({ error: 'Failed to archive document.' });
    }
  });

  app.get('/api/backup', (req, res) => {
    try {
      const db = loadDatabase();
      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'EXPORT_CORPORATE_BACKUP',
        'Administration & Security',
        'Generated full JSON corporate registry and financial backup.',
      );
      saveDatabase(db);
      res.setHeader('Content-Disposition', `attachment; filename="fils-corp-backup-${new Date().toISOString().slice(0, 10)}.json"`);
      res.json(db);
    } catch (err) {
      console.error('Backup export failed:', err);
      res.status(500).json({ error: 'Backup export failed.' });
    }
  });

  app.post('/api/ai/corporate-assistant', async (req, res) => {
    try {
      const { taskType, prompt, targetLanguage, divisionId } = req.body as {
        taskType?: string;
        prompt?: string;
        targetLanguage?: string;
        divisionId?: string;
      };

      if (!prompt || !prompt.trim()) {
        res.status(400).json({ error: 'Please provide instructions or source text for the AI Corporate Assistant.' });
        return;
      }

      const db = loadDatabase();
      const summary = computeDashboardSummary(db);
      const selectedDivision = divisionId ? db.divisions.find((d) => d.id === divisionId) : null;

      const corporateContext = {
        legalName: db.corporateProfile.legalName,
        headquarters: db.corporateProfile.headquarters,
        structure: db.corporateProfile.structure,
        liveMetrics: summary,
        divisions: db.divisions.map((d) => ({
          name: d.name,
          status: d.legalStatus,
          compliancePct: d.complianceProgress,
          registry: d.registryAuthority,
          licenseRequirement: d.licenseRequirement,
          budgetUsd: d.allocatedBudgetUsd,
        })),
        recentProjects: db.projects.slice(0, 6).map((p) => ({
          code: p.code,
          title: p.title,
          status: p.status,
          budgetUsd: p.budgetUsd,
          spentUsd: p.spentUsd,
          progressPct: p.progressPct,
        })),
        recentFinancials: db.financials.slice(0, 8).map((f) => ({
          ref: f.reference,
          category: f.category,
          amount: f.amount,
          currency: f.currency,
          usdEquivalent: f.usdEquivalent,
          status: f.paymentStatus,
        })),
      };

      const systemInstruction = [
        'You are the Executive AI Corporate Assistant for FILS MULTINATIONAL CORPORATION (FILS CORP), headquartered in Kigali, Rwanda.',
        'Core Mandate: Support international business operations, financial governance, project proposals, contract drafting for legal review, multi-language translation, meeting summaries, and market opportunity analysis.',
        'Strict Compliance Rule: NEVER fabricate financial numbers, unregistered licenses, or claim unformed subsidiaries as already licensed. Always base numerical references strictly on the verified live corporate database context provided below, and explicitly note regulatory prerequisites (e.g., RDB registration, BNR licensing for FILS Financial Services, RURA/FDA clearances) whenever relevant.',
        'For contracts or legal instruments, always mark the document as "DRAFT FOR QUALIFIED LEGAL COUNSEL REVIEW".',
        targetLanguage ? `Respond in ${targetLanguage}.` : 'Respond in crisp, authoritative executive prose matching the user prompt language.',
        selectedDivision ? `Primary Division Focus: ${selectedDivision.name} (${selectedDivision.legalStatus} - ${selectedDivision.registryAuthority}).` : '',
        `Task Mode: ${taskType || 'Executive Advisory'}`,
        `Verified Live Corporate Database Snapshot:\n${JSON.stringify(corporateContext, null, 2)}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt.trim(),
        config: {
          systemInstruction,
        },
      });

      const output = response.text;
      if (!output) {
        res.status(502).json({ error: 'The AI model returned an empty response. Please try again.' });
        return;
      }

      const { actor, role } = getActorMeta(req);
      appendAuditLog(
        db,
        actor,
        role,
        'AI_EXECUTIVE_ASSIST',
        'AI Corporate Assistant',
        `Executed AI workflow (${taskType || 'Advisory'}) for ${selectedDivision ? selectedDivision.name : 'Group Holding'}.`,
      );
      saveDatabase(db);

      res.json({ output, model: 'gemini-4-hydrogen', generatedAt: new Date().toISOString() });
    } catch (err: unknown) {
      console.error('AI Corporate Assistant error:', err);
      const message = err instanceof Error ? err.message : 'AI request failed.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FILS MULTINATIONAL CORPORATION server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
