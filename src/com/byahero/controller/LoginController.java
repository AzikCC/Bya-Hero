package com.byahero.controller;

import com.byahero.service.AuthService;
import com.byahero.service.SessionService;
import com.byahero.util.FormParser;
import com.byahero.view.HtmlUtil;
import com.byahero.view.TemplateLoader;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Handles /login.
 *   GET  = show the login form (or go to /admin or /checkin if already logged in)
 *   POST = check the username and password, start a session, go to the requested page
 */
public class LoginController extends BaseController {

    private final AuthService auth;
    private final SessionService sessions;
    private final TemplateLoader templates;

    public LoginController(AuthService auth, SessionService sessions, TemplateLoader templates) {
        this.auth = auth;
        this.sessions = sessions;
        this.templates = templates;
    }

    @Override
    protected void handleGet(HttpExchange exchange) throws IOException {
        String next = safeNext(FormParser.get(readQuery(exchange), "next"));
        if (sessions.getUsername(SessionCookie.read(exchange)) != null) {
            redirect(exchange, next);
            return;
        }
        sendHtml(exchange, 200, render("", "", next));
    }

    @Override
    protected void handlePost(HttpExchange exchange) throws IOException {
        Map<String, String> form = readFormBody(exchange);
        String username = FormParser.get(form, "username");
        String password = form.get("password"); // not trimmed: spaces can be part of a password
        String next = safeNext(FormParser.get(form, "next"));

        try {
            String realName = auth.login(username, password);
            // always a NEW token at login, and the old one (if any) is ended
            sessions.end(SessionCookie.read(exchange));
            SessionCookie.write(exchange, sessions.start(realName));
            redirect(exchange, next);
        } catch (RuntimeException e) {
            sendHtml(exchange, 401, render(e.getMessage(), username, next));
        }
    }

    /** Only allow safe in-app destinations after login (blocks open redirects). */
    private String safeNext(String next) {
        if ("/checkin".equals(next)) {
            return "/checkin";
        }
        return "/admin";
    }

    private String render(String errorMessage, String username, String next) {
        Map<String, String> values = new HashMap<String, String>();
        values.put("errorMessage", HtmlUtil.escape(errorMessage));
        values.put("username", HtmlUtil.escape(username));
        values.put("next", HtmlUtil.escape(next));
        return templates.render("login.html", values);
    }
}
