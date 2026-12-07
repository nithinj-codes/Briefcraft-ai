import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { analyzeRequest } from "@/lib/briefAnalysis.server";
import {
  createBriefRecord,
  deleteBriefRecord,
  getBriefRecord,
  listBriefRecords,
  updateBriefRecord,
} from "@/lib/briefHistory.server";

export const generateBrief = createServerFn({ method: "POST" })
  .validator(
    z.object({
      request: z.string().trim().min(25).max(12000),
    }),
  )
  .handler(({ data, context }) => analyzeRequest(context.getBase44().asServiceRole, data.request));

// History runs on the server with the service role: the Brief entity is not readable by
// visitors, so the device key below is the only way in. Each query is scoped by its hash.
const deviceToken = z.string().regex(/^[a-f0-9]{64}$/);
const briefJson = z.string().min(2).max(120000);
const briefId = z.string().min(1).max(64);

export const saveBrief = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: deviceToken,
      title: z.string().trim().min(1).max(160),
      request: z.string().max(12000),
      brief_json: briefJson,
    }),
  )
  .handler(({ data, context }) =>
    createBriefRecord(context.getBase44().asServiceRole, data.token, {
      title: data.title,
      request: data.request,
      briefJson: data.brief_json,
    }),
  );

export const listBriefs = createServerFn({ method: "GET" })
  .validator(z.object({ token: deviceToken }))
  .handler(({ data, context }) =>
    listBriefRecords(context.getBase44().asServiceRole, data.token),
  );

export const getBrief = createServerFn({ method: "GET" })
  .validator(z.object({ token: deviceToken, id: briefId }))
  .handler(({ data, context }) =>
    getBriefRecord(context.getBase44().asServiceRole, data.token, data.id),
  );

export const updateBrief = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: deviceToken,
      id: briefId,
      title: z.string().trim().min(1).max(160),
      brief_json: briefJson,
    }),
  )
  .handler(({ data, context }) =>
    updateBriefRecord(context.getBase44().asServiceRole, data.token, data.id, {
      title: data.title,
      briefJson: data.brief_json,
    }),
  );

export const deleteBrief = createServerFn({ method: "POST" })
  .validator(z.object({ token: deviceToken, id: briefId }))
  .handler(({ data, context }) =>
    deleteBriefRecord(context.getBase44().asServiceRole, data.token, data.id),
  );
