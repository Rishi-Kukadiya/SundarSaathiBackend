import { fail } from "./httpErrors.js";

export const assertAllowedImageHosts = (urls) => {
  const regex = /^https:\/\/i\.pinimg\.com\/.*\.jpg$/;
  for (const url of urls) {
    if (!regex.test(url)) {
      throw fail(400, `Image host not allowed: ${url}`);
    }
  }
};
