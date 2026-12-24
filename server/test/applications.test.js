import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { Application } from "../src/models/Application.js";

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe("application API", () => {
  it("rejects unknown fields, update operators, unsafe URL schemes and invalid dates", async () => {
    const created = await request(app).post("/api/applications").send({ company: "Acme", position: "Engineer", appliedAt: "2026-12-24" }).expect(201);
    const path = "/api/applications/" + created.body._id;
    await request(app).patch(path).send({ $unset: { company: 1 } }).expect(400);
    await request(app).patch(path).send({ jobUrl: "javascript:alert(1)" }).expect(400);
    await request(app).patch(path).send({ appliedAt: "2026-02-31" }).expect(400);
    await request(app).patch(path).send({ _id: created.body._id }).expect(400);
    await request(app).patch(path).send({ appliedAt: null }).expect(200)
      .expect(({ body }) => expect(body.appliedAt).toBeNull());
    await request(app).get(path).expect(200).expect(({ body }) => expect(body.company).toBe("Acme"));
  });
  it("creates, lists, reads, updates, and deletes an application", async () => {
    const created = await request(app)
      .post("/api/applications")
      .send({ company: "Acme", position: "Engineer" })
      .expect(201);
    expect(created.body.status).toBe("saved");
    expect(created.body.createdAt).toBeDefined();

    await request(app)
      .get("/api/applications")
      .expect(200)
      .expect(({ body }) => expect(body).toHaveLength(1));

    await request(app)
      .get(`/api/applications/${created.body._id}`)
      .expect(200)
      .expect(({ body }) => expect(body.company).toBe("Acme"));

    await request(app)
      .patch(`/api/applications/${created.body._id}`)
      .send({ status: "interviewing" })
      .expect(200)
      .expect(({ body }) => expect(body.status).toBe("interviewing"));

    await request(app)
      .delete(`/api/applications/${created.body._id}`)
      .expect(204);
    await request(app)
      .get(`/api/applications/${created.body._id}`)
      .expect(404);
  });

  it("rejects missing required fields and invalid status values", async () => {
    await request(app)
      .post("/api/applications")
      .send({ company: "Acme" })
      .expect(400);

    const created = await Application.create({
      company: "Acme",
      position: "Engineer",
    });
    await request(app)
      .patch(`/api/applications/${created.id}`)
      .send({ status: "unknown" })
      .expect(400);
  });

  it("returns not found for unknown IDs and bad request for malformed IDs", async () => {
    await request(app)
      .get(`/api/applications/${new mongoose.Types.ObjectId()}`)
      .expect(404);
    await request(app).get("/api/applications/not-an-id").expect(400);
  });
});
