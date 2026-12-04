import { factories } from '@strapi/strapi';
import { deepPopulate } from '../../../utils/deep-populate';

const UID = 'api::project-detail.project-detail';

export default factories.createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    ctx.query = { ...ctx.query, populate: deepPopulate(strapi, UID) as any };
    return super.find(ctx);
  },
  async findOne(ctx) {
    ctx.query = { ...ctx.query, populate: deepPopulate(strapi, UID) as any };
    return super.findOne(ctx);
  },
}));
