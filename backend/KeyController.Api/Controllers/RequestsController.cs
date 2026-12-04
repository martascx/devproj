using KeyController.Api.DTOs;
using KeyController.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KeyController.Api.Controllers;

public class RequestsController(RequestService requests) : ApiControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateRequestDto dto) =>
        FromResult(await requests.CreateAsync(CurrentEmployeeId, dto));

    [HttpGet("mine")]
    public async Task<List<RequestDto>> GetMine() =>
        await requests.GetAsync(employeeId: CurrentEmployeeId);

    [HttpGet]
    [Authorize(Roles = Admins)]
    public async Task<List<RequestDto>> GetAll([FromQuery] string? status) =>
        await requests.GetAsync(status: status);

    [HttpPost("{id:int}/approve")]
    [Authorize(Roles = Admins)]
    public async Task<IActionResult> Approve(int id, ApproveRequestDto dto) =>
        FromResult(await requests.ApproveAsync(id, CurrentEmployeeId, dto.Justification));

    [HttpPost("{id:int}/reject")]
    [Authorize(Roles = Admins)]
    public async Task<IActionResult> Reject(int id, RejectRequestDto dto) =>
        FromResult(await requests.RejectAsync(id, CurrentEmployeeId, dto.Justification));
}
