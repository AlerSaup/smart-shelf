
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SmartShelf.API.Data;
using SmartShelf.API.Managers;
using SmartShelf.API.Repositories;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = null;
    });
builder.Services.AddOpenApi();

builder.Services.AddDbContext<SmartShelfDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IWarehouseShelfRepository, WarehouseShelfRepository>();
builder.Services.AddScoped<IWarehouseShelfManager, WarehouseShelfManager>();
builder.Services.AddScoped<ICorridorRepository, CorridorRepository>();
builder.Services.AddScoped<ICorridorManager, CorridorManager>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();

app.Run();
