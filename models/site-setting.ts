import { InferSchemaType, model, models, Schema } from "mongoose";

const siteSettingSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

siteSettingSchema.index({ key: 1 }, { unique: true });

export type SiteSetting = InferSchemaType<typeof siteSettingSchema>;

const SiteSettingModel =
  models.SiteSetting ?? model("SiteSetting", siteSettingSchema);

export default SiteSettingModel;
