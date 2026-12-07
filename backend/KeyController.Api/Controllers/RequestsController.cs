using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RequestsController(RequestService requestService) : ControllerBase
{
    private int CurrentUserId => int.Parse(User.FindFirst("sub")!.Value);

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRequestDto dto)
    {
        var result = await requestService.CreateAsync(CurrentUserId, dto);
        return ToActionResult(result);
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyRequests([FromQuery] string? status = null)
    {
        var requests = await requestService.GetAsync(employeeId: CurrentUserId, status: status);
        return Ok(requests);
    }

    [HttpGet]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> GetAll([FromQuery] string? status = null)
    {
        var requests = await requestService.GetAsync(status: status);
        return Ok(requests);
    }

    [HttpPut("{id:int}/approve")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> Approve(int id, [FromBody] ApproveRequestDto? dto)
    {
        var result = await requestService.ApproveAsync(id, CurrentUserId, dto?.Justification);
        return ToActionResult(result);
    }

    [HttpPut("{id:int}/reject")]
    [Authorize(Roles = "Administrator")]
    public async Task<IActionResult> Reject(int id, [FromBody] RejectRequestDto dto)
    {
        var result = await requestService.RejectAsync(id, CurrentUserId, dto.Justification);
        return ToActionResult(result);
    }

    private IActionResult ToActionResult(ServiceResult result) =>
        result.Error is null
            ? StatusCode(result.StatusCode, new { id = result.Id })
            : StatusCode(result.StatusCode, new { message = result.Error });
}