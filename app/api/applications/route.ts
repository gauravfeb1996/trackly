import { NextResponse } from "next/server";

import { applicationSchema } from "@/app/_components/applications/application-schema";
import { db } from "@/lib/db";

const DEFAULT_CANDIDATE = {
  name: "Gaurav",
  email: "gaurav@trackly.local",
};

function normaliseCompanyName(name: string) {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const parsed = applicationSchema.safeParse(body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Invalid application data.",
        issues: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const companyName = data.companyName.trim();
  const normalisedName = normaliseCompanyName(companyName);
  const companyUrl = data.companyCareersUrl.trim() || null;
  const trackingUrl = data.jobPostingUrl.trim() || null;
  const myNotes = data.notes.trim() || null;
  const createdOn = new Date(`${data.appliedDate}T00:00:00.000Z`);

  try {
    const result = await db.transaction(async (tx) => {
      let candidate = await tx.orm.public.Candidate.first();

      if (!candidate) {
        candidate = await tx.orm.public.Candidate.create(DEFAULT_CANDIDATE);
      }

      let company = await tx.orm.public.Company.where({
        normalisedName,
      }).first();

      if (!company) {
        company = await tx.orm.public.Company.create({
          name: companyName,
          normalisedName,
          url: companyUrl,
          isVerified: false,
        });
      } else if (companyUrl && !company.url) {
        const updatedCompany = await tx.orm.public.Company.where({
          id: company.id,
        }).update({
          url: companyUrl,
        });
        if (updatedCompany) {
          company = updatedCompany;
        }
      }

      const application = await tx.orm.public.Application.create({
        designation: data.jobTitle.trim(),
        candidateId: candidate.id,
        companyId: company.id,
        stage: data.stage,
        status: data.status,
        createdOn,
        trackingUrl,
        currentSteps: data.stage,
        myNotes,
      });

      await tx.orm.public.ApplicationStep.create({
        applicationId: application.id,
        stepName: data.stage,
        stepDate: createdOn,
        notes: null,
      });

      return { application, company };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Failed to save application:", error);
    return NextResponse.json(
      { error: "Failed to save application in the database." },
      { status: 500 },
    );
  }
}
