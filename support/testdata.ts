import raw from '../tests/fixtures/testdata.json';
import { site } from './site';

// Troca os marcadores {{brand}} e {{baseURL}} pelos valores do ambiente.
const filled = JSON.stringify(raw)
  .replaceAll('{{brand}}', site.brand)
  .replaceAll('{{baseURL}}', site.baseURL);

const testdata: typeof raw = JSON.parse(filled);
export default testdata;
