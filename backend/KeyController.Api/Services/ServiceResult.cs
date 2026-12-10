namespace KeyController.Api.Services;

// Resultado de uma operação: o código HTTP e, em caso de erro, a mensagem
public record ServiceResult(int StatusCode, string? Error = null, int Id = 0)
{
    public static ServiceResult Ok(int id) => new(StatusCodes.Status200OK, Id: id);
    public static ServiceResult BadRequest(string error) => new(StatusCodes.Status400BadRequest, error);
    public static ServiceResult NotFound(string error) => new(StatusCodes.Status404NotFound, error);
    public static ServiceResult Forbidden(string error) => new(StatusCodes.Status403Forbidden, error);
    public static ServiceResult Conflict(string error) => new(StatusCodes.Status409Conflict, error);
}
