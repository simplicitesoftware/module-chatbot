package com.simplicite.extobjects.Chatbot;

import org.json.JSONObject;

import com.simplicite.util.Tool;
import com.simplicite.util.exceptions.HTTPException;
import com.simplicite.util.tools.Parameters;

/**
 * Chatbot server side API
 */
public class Chatbot extends com.simplicite.webapp.services.RESTServiceExternalObject {
	private static final long serialVersionUID = 1L;

	private String reply(String msg) {
		// You can implement your custom business logic here,
		// e.g.:
		// - call an external AI service for an automated reply
		// - request a manual reply from another user
		// - store the messages & replies for traceability
		// - etc.
		return Tool.isEmpty(msg)
			? "You said nothing :-("
			: "<i>At " + new java.util.Date().toString() + "</i>, you said \"<b>" + msg + "</b>\"";
	}

	@Override
	public final Object post(Parameters params) throws HTTPException {
		try {
			JSONObject data = params.getJSONObject();
			String msg = data.getString("message");
			return new JSONObject().put("message", msg).put("reply", reply(msg));
		} catch (Exception e) {
			return error(e);
		}
	}
}