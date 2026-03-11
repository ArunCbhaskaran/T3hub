class ResponseUtil {
  /**
   * Send a standardised success response.
   * @param {import('express').Response} res
   * @param {number} statusCode
   * @param {string} message
   * @param {*} data - optional payload
   */
  success(res, statusCode = 200, message = "Success", data = undefined) {
    const payload = { success: true, message };
    if (data !== undefined) payload.data = data;
    return res.status(statusCode).json(payload);
  }
}

export default new ResponseUtil();
