import { z } from "zod";

// Strict mode requires every property. Represent omitted optional fields as
// null on the wire, then restore absence before validating the original schema.
export function groqSchema(shape: z.ZodType) {
  const schema = z.toJSONSchema(shape, {
    target: "draft-7",
    override({ jsonSchema }) {
      const fields = jsonSchema.properties;
      if (!fields) return;
      for (const [key, field] of Object.entries(fields)) {
        if (typeof field === "object" && !jsonSchema.required?.includes(key)) {
          fields[key] = { anyOf: [field, { type: "null" }] };
        }
      }
      jsonSchema.required = Object.keys(fields);
      jsonSchema.additionalProperties = false;
    },
  });
  delete schema.$schema;
  return schema;
}
