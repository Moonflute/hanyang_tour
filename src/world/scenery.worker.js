import { survey } from './parcel.js';

self.onmessage = ({ data: id }) => {
  const { body, buffers } = survey(id);
  self.postMessage(body, buffers);
};
