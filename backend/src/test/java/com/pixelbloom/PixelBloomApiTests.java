package com.pixelbloom;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PixelBloomApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldReturnEightSeededFlowers() throws Exception {
        mockMvc.perform(get("/api/flowers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].name").value("Rose"));
    }

    @Test
    void shouldSearchFlowersByName() throws Exception {
        mockMvc.perform(get("/api/flowers").param("search", "Lavender"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].flowerType").value("LAVENDER"));
    }

    @Test
    void shouldCreateAndRetrieveBouquetWithComputedPrice() throws Exception {
        String body = """
                {
                  "name": "Dream Garden",
                  "wrappingStyle": "PASTEL_PINK",
                  "ribbonColor": "GOLD",
                  "includeLeaves": true,
                  "includeSparkles": true,
                  "flowers": [
                    { "flowerId": 1, "quantity": 2, "positionX": 450, "positionY": 300, "rotation": -10 },
                    { "flowerId": 7, "quantity": 1, "positionX": 550, "positionY": 310, "rotation": 12 }
                  ]
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/bouquets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Dream Garden"))
                .andExpect(jsonPath("$.totalPrice").value(15.00))
                .andExpect(jsonPath("$.flowers.length()").value(2))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        long bouquetId = json.get("id").asLong();

        mockMvc.perform(get("/api/bouquets/" + bouquetId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(bouquetId))
                .andExpect(jsonPath("$.wrappingStyle").value("PASTEL_PINK"));
    }

    @Test
    void shouldRejectInvalidFlowerSelectionAndInvalidQuantities() throws Exception {
        String invalidFlowerBody = """
                {
                  "name": "Bad Flower",
                  "wrappingStyle": "KRAFT",
                  "ribbonColor": "RED",
                  "flowers": [
                    { "flowerId": 9999, "quantity": 1, "positionX": 500, "positionY": 300, "rotation": 0 }
                  ]
                }
                """;

        mockMvc.perform(post("/api/bouquets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidFlowerBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid flower ID: 9999"));

        String invalidQtyBody = """
                {
                  "name": "Zero Qty",
                  "wrappingStyle": "KRAFT",
                  "ribbonColor": "RED",
                  "flowers": [
                    { "flowerId": 1, "quantity": 0, "positionX": 500, "positionY": 300, "rotation": 0 }
                  ]
                }
                """;

        mockMvc.perform(post("/api/bouquets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidQtyBody))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void shouldCreateGreetingCardAndRejectOverlyLongMessage() throws Exception {
        String validCard = """
                {
                  "recipientName": "Maya",
                  "senderName": "Alex",
                  "message": "Happy Birthday! Hope your day blooms brightly.",
                  "template": "BIRTHDAY_BLOOMS",
                  "backgroundColor": "#FFF0F4"
                }
                """;

        mockMvc.perform(post("/api/cards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validCard))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.recipientName").value("Maya"));

        String tooLongMsg = "a".repeat(501);
        String invalidCard = """
                {
                  "recipientName": "Maya",
                  "senderName": "Alex",
                  "message": "%s",
                  "template": "SWEET_AND_SIMPLE",
                  "backgroundColor": "#FFFCF8"
                }
                """.formatted(tooLongMsg);

        mockMvc.perform(post("/api/cards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidCard))
                .andExpect(status().isBadRequest());
    }

    @Test
    void shouldGenerateUniqueGiftAndRetrieveByCodeAndRejectUnknownCode() throws Exception {
        String giftPayload = """
                {
                  "bouquet": {
                    "name": "Sunshine Bundle",
                    "wrappingStyle": "CREAM",
                    "ribbonColor": "SAGE_GREEN",
                    "flowers": [
                      { "flowerId": 3, "quantity": 1, "positionX": 500, "positionY": 280, "rotation": 0 },
                      { "flowerId": 4, "quantity": 2, "positionX": 400, "positionY": 320, "rotation": -10 }
                    ]
                  },
                  "greetingCard": {
                    "recipientName": "Sam",
                    "senderName": "Jordan",
                    "message": "Sending a little sunshine your way!",
                    "template": "JUST_BECAUSE",
                    "backgroundColor": "#FFF5DA"
                  }
                }
                """;

        MvcResult first = mockMvc.perform(post("/api/gifts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(giftPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.giftCode").isNotEmpty())
                .andExpect(jsonPath("$.shareableUrl").isNotEmpty())
                .andReturn();

        MvcResult second = mockMvc.perform(post("/api/gifts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(giftPayload))
                .andExpect(status().isCreated())
                .andReturn();

        String code1 = objectMapper.readTree(first.getResponse().getContentAsString()).get("giftCode").asText();
        String code2 = objectMapper.readTree(second.getResponse().getContentAsString()).get("giftCode").asText();

        assertThat(code1).isNotEqualTo(code2);
        assertThat(code1.length()).isGreaterThanOrEqualTo(12);

        mockMvc.perform(get("/api/gifts/" + code1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.giftCode").value(code1))
                .andExpect(jsonPath("$.bouquet.name").value("Sunshine Bundle"))
                .andExpect(jsonPath("$.greetingCard.recipientName").value("Sam"));

        mockMvc.perform(get("/api/gifts/nonexistent-code-12345"))
                .andExpect(status().isNotFound());
    }
}
