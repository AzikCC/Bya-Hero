package com.byahero.view;

import com.byahero.model.Bus;
import com.byahero.model.BusStatus;
import com.byahero.service.BoardService;
import com.byahero.service.FareService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Builds the passenger-facing live terminal dashboard. */
public class BoardPage {
    private final TemplateLoader templates;
    private final BoardService boardService;
    private final FareService fareService;

    public BoardPage(TemplateLoader templates, BoardService boardService, FareService fareService) {
        this.templates = templates;
        this.boardService = boardService;
        this.fareService = fareService;
    }

    public String render(String errorMessage) {
        Map<String, String> values = new HashMap<String, String>();
        values.put("errorMessage", HtmlUtil.escape(errorMessage));
        values.put("boardContent", buildBoardContent());
        return templates.render("board.html", values);
    }

    /** Fills partials/board-content.html (or board-empty.html when no bus is in the terminal). */
    private String buildBoardContent() {
        Map<String, List<Bus>> groups = boardService.getActiveBusesByDestination();
        if (groups.isEmpty()) {
            return templates.partial("board-empty.html", new HashMap<String, String>());
        }

        int total = 0;
        int loading = 0;
        int arrived = 0;
        StringBuilder lanes = new StringBuilder();
        for (String destination : groups.keySet()) {
            List<Bus> buses = groups.get(destination);
            total += buses.size();
            for (Bus bus : buses) {
                if (bus.getStatus() == BusStatus.LOADING) loading++;
                if (bus.getStatus() == BusStatus.ARRIVED) arrived++;
            }
            lanes.append(buildLane(destination, buses)).append('\n');
        }

        Map<String, String> values = new HashMap<String, String>();
        values.put("totalCount", String.valueOf(total));
        values.put("arrivedCount", String.valueOf(arrived));
        values.put("loadingCount", String.valueOf(loading));
        values.put("lanes", lanes.toString());
        return templates.partial("board-content.html", values);
    }

    /** One destination with its buses: partials/board-lane.html. */
    private String buildLane(String destination, List<Bus> buses) {
        double baseFare = fareService.getBaseFare(destination);

        StringBuilder bays = new StringBuilder();
        for (Bus bus : buses) {
            bays.append(buildBay(bus, baseFare)).append('\n');
        }

        String baseFareHtml = "";
        if (baseFare >= 0) {
            Map<String, String> fareValues = new HashMap<String, String>();
            fareValues.put("amount", HtmlUtil.money(baseFare));
            baseFareHtml = templates.partial("board-base-fare.html", fareValues);
        }

        Map<String, String> values = new HashMap<String, String>();
        values.put("destination", HtmlUtil.escape(destination));
        values.put("destinationUrl", HtmlUtil.urlEncode(destination));
        values.put("baseFare", baseFareHtml);
        values.put("bays", bays.toString());
        return templates.partial("board-lane.html", values);
    }

    /** One bus card: partials/bay-card.html. */
    private String buildBay(Bus bus, double baseFare) {
        String type = bus.getBusType().toLowerCase();
        String status = bus.getStatus().name().toLowerCase();

        Map<String, String> values = new HashMap<String, String>();
        values.put("type", type);
        values.put("typeName", HtmlUtil.capitalize(type));
        values.put("status", status);
        values.put("statusLabel", HtmlUtil.capitalize(status));
        values.put("plate", HtmlUtil.escape(bus.getPlate()));
        values.put("operator", HtmlUtil.escape(bus.getOperator()));
        values.put("bay", HtmlUtil.escape(bus.getBay()));
        values.put("departure", HtmlUtil.escape(bus.getEstDeparture()));
        values.put("fare", baseFare < 0 ? "Fare not set" : "&#8369;" + HtmlUtil.money(bus.calculateFare(baseFare)));
        return templates.partial("bay-card.html", values);
    }
}
