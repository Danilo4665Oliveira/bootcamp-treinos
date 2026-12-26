import { fromNodeHeaders } from "better-auth/node";
import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";

import { NotFoundError } from "../errors/index.js";
import { auth } from "../lib/auth.js";
import {
  CreateRunSessionBodySchema,
  ErrorSchema,
  ListRunSessionsSchema,
  RunSessionSchema,
} from "../schemas/index.js";
import { CreateRunSession } from "../usecases/CreateRunSession.js";
import { DeleteRunSession } from "../usecases/DeleteRunSession.js";
import { GetRunSession } from "../usecases/GetRunSession.js";
import { ListRunSessions } from "../usecases/ListRunSessions.js";

const CREATE_RUN_BODY_LIMIT_BYTES = 5 * 1024 * 1024;

export const runSessionRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().route({
    method: "POST",
    url: "/",
    bodyLimit: CREATE_RUN_BODY_LIMIT_BYTES,
    schema: {
      tags: ["Runs"],
      summary: "Save a finished run session",
      body: CreateRunSessionBodySchema,
      response: {
        201: RunSessionSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await auth.api.getSession({
          headers: fromNodeHeaders(request.headers),
        });
        if (!session) {
          return reply.status(401).send({
            error: "Unauthorized",
            code: "UNAUTHORIZED",
          });
        }

        const createRunSession = new CreateRunSession();
        const result = await createRunSession.execute({
          userId: session.user.id,
          ...request.body,
        });

        return reply.status(201).send(result);
      } catch (error) {
        app.log.error(error);
        return reply.status(500).send({
          error: "Internal server error",
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/",
    schema: {
      tags: ["Runs"],
      summary: "List the user's run sessions (newest first, without GPS route)",
      response: {
        200: ListRunSessionsSchema,
        401: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await auth.api.getSession({
          headers: fromNodeHeaders(request.headers),
        });
        if (!session) {
          return reply.status(401).send({
            error: "Unauthorized",
            code: "UNAUTHORIZED",
          });
        }

        const listRunSessions = new ListRunSessions();
        const result = await listRunSessions.execute({
          userId: session.user.id,
        });

        return reply.status(200).send(result);
      } catch (error) {
        app.log.error(error);
        return reply.status(500).send({
          error: "Internal server error",
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "GET",
    url: "/:runSessionId",
    schema: {
      tags: ["Runs"],
      summary: "Get a run session (with GPS route)",
      params: z.object({
        runSessionId: z.uuid(),
      }),
      response: {
        200: RunSessionSchema,
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await auth.api.getSession({
          headers: fromNodeHeaders(request.headers),
        });
        if (!session) {
          return reply.status(401).send({
            error: "Unauthorized",
            code: "UNAUTHORIZED",
          });
        }

        const getRunSession = new GetRunSession();
        const result = await getRunSession.execute({
          userId: session.user.id,
          runSessionId: request.params.runSessionId,
        });

        return reply.status(200).send(result);
      } catch (error) {
        app.log.error(error);

        if (error instanceof NotFoundError) {
          return reply.status(404).send({
            error: error.message,
            code: "NOT_FOUND_ERROR",
          });
        }

        return reply.status(500).send({
          error: "Internal server error",
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    },
  });

  app.withTypeProvider<ZodTypeProvider>().route({
    method: "DELETE",
    url: "/:runSessionId",
    schema: {
      tags: ["Runs"],
      summary: "Delete a run session",
      params: z.object({
        runSessionId: z.uuid(),
      }),
      response: {
        204: z.null(),
        401: ErrorSchema,
        404: ErrorSchema,
        500: ErrorSchema,
      },
    },
    handler: async (request, reply) => {
      try {
        const session = await auth.api.getSession({
          headers: fromNodeHeaders(request.headers),
        });
        if (!session) {
          return reply.status(401).send({
            error: "Unauthorized",
            code: "UNAUTHORIZED",
          });
        }

        const deleteRunSession = new DeleteRunSession();
        await deleteRunSession.execute({
          userId: session.user.id,
          runSessionId: request.params.runSessionId,
        });

        return reply.status(204).send(null);
      } catch (error) {
        app.log.error(error);

        if (error instanceof NotFoundError) {
          return reply.status(404).send({
            error: error.message,
            code: "NOT_FOUND_ERROR",
          });
        }

        return reply.status(500).send({
          error: "Internal server error",
          code: "INTERNAL_SERVER_ERROR",
        });
      }
    },
  });
};
