import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { companyName, departments, layout, size } = await req.json();
    if (!companyName?.trim() || !departments?.trim()) {
      return NextResponse.json({ error: "Company name and departments are required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert in organizational design and HR strategy. Generate comprehensive org charts with clear hierarchy, role definitions, and RACI-style responsibility matrix.`,
        },
        {
          role: "user",
          content: `Generate a detailed organizational structure and visual org chart for:

**Company Name:** ${companyName}
**Company Size:** ${size || "Mid-size (50-200 employees)"}
**Departments & Teams:** ${departments}
**Preferred Layout:** ${layout || "Hierarchical"}

Generate a comprehensive response including:

## Organizational Overview
- Recommended org structure type
- Key leadership positions
- Span of control recommendations

## ASCII Org Chart
Draw a clear ASCII org chart showing the hierarchy with department names and key roles. Use box-drawing characters or creative ASCII art.

## Department Breakdown
For each department, provide:
- Head count recommendation
- Key roles (3-5 per department)
- Primary responsibilities
- Key cross-department dependencies

## Role Responsibility Matrix (RACI Style)
Create a RACI matrix for 5 key company processes:
1. Product Development
2. Sales & Revenue
3. Customer Support
4. Finance & Compliance
5. People Operations

With roles: CEO, COO, VP Eng, VP Sales, Head of CS, CFO, HR Lead

## Reporting Lines Summary
List the top 10-15 reporting relationships.

## Staffing Recommendations
- Critical hires for the next 6 months
- Key roles to outsource vs. hire
- Recommended hiring sequence

Format everything clearly with ### headers and tables.`,
        },
      ],
      max_tokens: 1400,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
