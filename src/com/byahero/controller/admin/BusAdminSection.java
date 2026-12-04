package com.byahero.controller.admin;

import com.byahero.model.Bus;
import com.byahero.service.BusAdminService;
import com.byahero.util.FormParser;
import com.byahero.view.HtmlUtil;
import com.byahero.view.TemplateLoader;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The "bus" forms and table of the admin page. */
public class BusAdminSection extends BaseAdminSection {

    private final BusAdminService service;
    private final TemplateLoader templates;

    public BusAdminSection(BusAdminService service, TemplateLoader templates) {
        this.service = service;
        this.templates = templates;
    }

    @Override
    public String getName() {
        return "bus";
    }

    @Override
    protected String getLabel() {
        return "Bus";
    }

    @Override
    protected void add(Map<String, String> form) {
        service.addBus(FormParser.get(form, "plate"), FormParser.get(form, "busType"),
                FormParser.get(form, "operator"), FormParser.get(form, "destination"),
                FormParser.get(form, "bay"), FormParser.get(form, "estDeparture"));
    }

    @Override
    protected void update(Map<String, String> form) {
        service.updateBus(FormParser.get(form, "plate"), FormParser.get(form, "operator"),
                FormParser.get(form, "destination"), FormParser.get(form, "status"),
                FormParser.get(form, "bay"), FormParser.get(form, "estDeparture"));
    }

    @Override
    protected void delete(Map<String, String> form) {
        service.deleteBus(FormParser.get(form, "plate"));
    }

    @Override
    public Map<String, String> getPlaceholders() {
        StringBuilder rows = new StringBuilder();
        List<Bus> buses = service.getAllBuses();
        for (int i = 0; i < buses.size(); i++) {
            Bus bus = buses.get(i);
            Map<String, String> row = new HashMap<String, String>();
            row.put("plate", HtmlUtil.escape(bus.getPlate()));
            row.put("busType", HtmlUtil.escape(bus.getBusType()));
            row.put("operator", HtmlUtil.escape(bus.getOperator()));
            row.put("destination", HtmlUtil.escape(bus.getDestination()));
            row.put("status", String.valueOf(bus.getStatus()));
            row.put("bay", HtmlUtil.escape(bus.getBay()));
            row.put("estDeparture", HtmlUtil.escape(bus.getEstDeparture()));
            rows.append(templates.partial("admin-bus-row.html", row)).append('\n');
        }
        Map<String, String> values = new HashMap<String, String>();
        values.put("busRows", rows.toString());
        values.put("busTypeOptions", HtmlUtil.options(templates, service.getBusTypes(), "", true));
        // admin.html already starts these two dropdowns with an empty "keep current" choice
        values.put("operatorOptions", HtmlUtil.options(templates, service.getOperatorNames(), ""));
        values.put("statusOptions", HtmlUtil.options(templates, service.getBusStatuses(), "", true));
        return values;
    }
}
