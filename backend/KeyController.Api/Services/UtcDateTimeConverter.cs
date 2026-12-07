using System.Text.Json;
using System.Text.Json.Serialization;

namespace KeyController.Api.Services;

// A base guarda as datas em UTC (SYSUTCDATETIME e DateTime.UtcNow), mas o EF devolve-as sem fuso.
// Este conversor marca-as como UTC ao enviar e converte para UTC ao receber.
public class UtcDateTimeConverter : JsonConverter<DateTime>
{
    public override DateTime Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options) =>
        reader.GetDateTime().ToUniversalTime();

    public override void Write(Utf8JsonWriter writer, DateTime value, JsonSerializerOptions options) =>
        writer.WriteStringValue(DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
