package com.byahero.controller.admin;

import com.byahero.model.RouteStop;
import com.byahero.service.RouteAdminService;
import com.byahero.util.FormParser;
import com.byahero.view.HtmlUtil;
import com.byahero.view.TemplateLoader;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The "route" forms and table of the admin page. */
public class RouteAdminSection extends BaseAdminSection {

    private final RouteAdminService service;
    private final TemplateLoader templates;

    public RouteAdminSection(RouteAdminService service, TemplateLoader templates) {
        this.service = service;
        this.templates = templates;
    }

    @Override
    public String getName() {
        return "route";
    }

    @Override
    protected String getLabel() {
        return "Route stop";
    }

    @Override
    protected void add(Map<String, String> form) {
        service.addStop(FormParser.get(form, "destination"), FormParser.get(form, "stopOrder"),
                FormParser.get(form, "stopName"), FormParser.get(form, "road"));
    }

    @Override
    protected void update(Map<String, String> form) {
        service.updateStop(FormParser.get(form, "destination"), FormParser.get(form, "stopOrder"),
                FormParser.get(form, "stopName"), FormParser.get(form, "road"));
    }

    @Override
    protected void delete(Map<String, String> form) {
        service.deleteStop(FormParser.get(form, "destination"), FormParser.get(form, "stopOrder"));
    }

    @Override
    public Map<String, String> getPlaceholders() {
        StringBuilder rows = new StringBuilder();
        List<RouteStop> stops = service.getAllStops();
        for (int i = 0; i < stops.size(); i++) {
            RouteStop stop = stops.get(i);
            Map<String, String> row = new HashMap<String, String>();
            row.put("destination", HtmlUtil.escape(stop.getDestination()));
            row.put("stopOrder", String.valueOf(stop.getStopOrder()));
            row.put("stopName", HtmlUtil.escape(stop.getStopName()));
            row.put("road", HtmlUtil.escape(stop.getRoad()));
            rows.append(templates.partial("admin-route-row.html", row)).append('\n');
        }
        Map<String, String> values = new HashMap<String, String>();
        values.put("routeRows", rows.toString());
        return values;
    }
}
