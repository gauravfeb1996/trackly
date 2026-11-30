import { NextResponse } from "next/server";
import { applicationSchema } from "@/app/_components/applications/application-schema";
import { db } from "@/lib/db";
import { or } from "@prisma/orm-postgres/orm-client";
import { sanitizeApplication } from "@/lib/sanitize-application";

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Pagination
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    const offset = (page - 1) * limit;

    // Filters
    const search = searchParams.get("search")?.trim() || "";
    const stage = searchParams.get("stage")?.trim() || "";
    const status = searchParams.get("status")?.trim() || "";

    // Start with Application collection
    let filteredQuery = db.orm.public.Application;

    // Search by company name OR designation
    if (search) {
      const pattern = `%${search}%`;

      // First find companies matching the search text
      const matchingCompanies = await db.orm.public.Company
        .where((company) => company.name.ilike(pattern))
        .select("id")
        .all();

      const companyIds = matchingCompanies.map(
        (company) => company.id
      );

      // Then filter applications by designation OR company ID
      filteredQuery = filteredQuery.where((app) =>
        companyIds.length > 0
          ? or(
            app.designation.ilike(pattern),
            app.companyId.in(companyIds)
          )
          : app.designation.ilike(pattern)
      );
    }

    // Filter by stage
    if (stage) {
      filteredQuery = filteredQuery.where((app) =>
        app.stage.eq(stage)
      );
    }

    // Filter by status
    if (status) {
      filteredQuery = filteredQuery.where((app) =>
        app.status.eq(status)
      );
    }

    // Fetch applications and count using the SAME filters
    const [applications, aggResult] = await Promise.all([
      filteredQuery
        .include("company")
        .orderBy((app) => app.createdOn.desc())
        .limit(limit)
        .offset(offset)
        .all(),

      filteredQuery.aggregate((agg) => ({
        total: agg.count(),
      })),
    ]);

    const totalCount = aggResult.total;
    const totalPages = Math.ceil(totalCount / limit);
    const sanitizedApplications = applications.map(
      sanitizeApplication
    );

    return NextResponse.json({
      success: true,
      data: sanitizedApplications,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Failed to fetch applications:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch applications",
      },
      { status: 500 }
    );
  }
}