import "zone.js";
import "@angular/compiler";
import { provideHttpClient } from "@angular/common/http";
import { HttpTestingController, provideHttpClientTesting } from "@angular/common/http/testing";
import { TestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it } from "vitest";
import { LabComponent } from "./reference/lab.component";
import { url } from "../scenario";

beforeAll(() => { TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting()); });
afterAll(() => { TestBed.resetTestEnvironment(); });
let http: HttpTestingController;
let lab: LabComponent;

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [LabComponent],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  http = TestBed.inject(HttpTestingController);
  lab = TestBed.createComponent(LabComponent).componentInstance;
});
afterEach(() => {
  http.verify();
  TestBed.resetTestingModule();
});

it("tears down in-flight HTTP and prevents a late error from committing", async () => {
  const old = lab.start("blocked");
  const a = http.expectOne(url("blocked", 1));
  const current = lab.start("active");
  expect(a.cancelled).toBe(true);
  http.expectOne(url("active", 1)).flush({
    items: [], total: 0, page: 1, pageSize: 10, requestId: "b", servedAt: "now",
  });
  await Promise.all([old, current]);
  expect(lab.describe(lab.view())).toBe("active · 0 orders");
});

it("cancels a scheduled retry on clear", async () => {
  const work = lab.start("blocked");
  http.expectOne(url("blocked", 1)).flush({}, {status: 503, statusText: "Busy"});
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(lab.view().kind).toBe("waiting");
  lab.clear();
  await work;
  expect(lab.view().kind).toBe("idle");
  expect(lab.attempts()).toBe(1);
  expect(lab.pending()).toBe(0);
});

it("does not trust a malformed 200 response or retry it", async () => {
  const work = lab.start("active");
  http.expectOne(url("active", 1)).flush({ total: "0" });
  await work;
  expect(lab.view().kind).toBe("error");
  expect(lab.attempts()).toBe(1);
});
