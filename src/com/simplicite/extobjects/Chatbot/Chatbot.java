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
		// You can implement your custom business logic here:
		return Tool.isEmpty(msg)
			? "You said nothing :-("
			: "At " + new java.util.Date().toString() +  " you said " + msg + "!";
	}

	@Override
	public Object post(Parameters params) throws HTTPException {
		String msg = params.getParameter("message", "");
		String rep = reply(msg);
		return new JSONObject().put("message", msg).put("reply", rep);
	}
}
